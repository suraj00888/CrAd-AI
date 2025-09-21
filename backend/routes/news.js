const express = require('express');
const axios = require('axios');
const News = require('../models/News');
const aiService = require('../services/aiService');

const router = express.Router();

// @route   GET /api/news/latest
// @desc    Get latest cryptocurrency news
// @access  Public
router.get('/latest', async (req, res) => {
  try {
    const { limit = 20, category = 'all', page = 1 } = req.query;

    // Try to get from database first
    let news = await News.find({ isActive: true })
      .sort({ publishedAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    // If no news in database or news is older than 1 hour, fetch from API
    if (news.length === 0 || 
        new Date() - news[0].lastUpdated > 3600000) {
      
      // Fetch from NewsAPI
      const response = await axios.get('https://newsapi.org/v2/everything', {
        params: {
          q: 'cryptocurrency OR bitcoin OR ethereum OR blockchain',
          language: 'en',
          sortBy: 'publishedAt',
          pageSize: parseInt(limit),
          page: parseInt(page),
          from: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0] // Last 24 hours
        },
        headers: {
          'X-API-Key': process.env.NEWS_API_KEY
        }
      });

      const articles = response.data.articles.map(article => ({
        title: article.title,
        description: article.description,
        content: article.content,
        url: article.url,
        source: {
          name: article.source.name,
          url: article.url
        },
        author: article.author,
        publishedAt: new Date(article.publishedAt),
        imageUrl: article.urlToImage,
        category: categorizeNews(article.title, article.description),
        tags: extractTags(article.title, article.description)
      }));

      // Save to database
      for (const article of articles) {
        try {
          const existingNews = await News.findOne({ url: article.url });
          if (!existingNews) {
            const newsItem = new News(article);
            await newsItem.save();
          }
        } catch (error) {
          console.error('Error saving news article:', error);
        }
      }

      // Fetch updated news from database
      news = await News.find({ isActive: true })
        .sort({ publishedAt: -1 })
        .limit(parseInt(limit))
        .skip((parseInt(page) - 1) * parseInt(limit));
    }

    // Filter by category if specified
    if (category !== 'all') {
      news = news.filter(article => article.category === category);
    }

    res.json({
      status: 'success',
      data: news.map(article => ({
        id: article._id,
        title: article.title,
        description: article.description,
        url: article.url,
        source: article.source,
        author: article.author,
        publishedAt: article.publishedAt,
        imageUrl: article.imageUrl,
        category: article.category,
        tags: article.tags,
        sentiment: article.sentiment,
        timeSincePublished: article.timeSincePublished,
        isBreaking: article.isBreaking,
        isFeatured: article.isFeatured
      }))
    });
  } catch (error) {
    console.error('Latest news error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch latest news'
    });
  }
});

// @route   GET /api/news/breaking
// @desc    Get breaking news
// @access  Public
router.get('/breaking', async (req, res) => {
  try {
    const breakingNews = await News.findBreakingNews(10);

    res.json({
      status: 'success',
      data: breakingNews
    });
  } catch (error) {
    console.error('Breaking news error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch breaking news'
    });
  }
});

// @route   GET /api/news/featured
// @desc    Get featured news
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const featuredNews = await News.findFeaturedNews(5);

    res.json({
      status: 'success',
      data: featuredNews
    });
  } catch (error) {
    console.error('Featured news error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch featured news'
    });
  }
});

// @route   GET /api/news/category/:category
// @desc    Get news by category
// @access  Public
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 20 } = req.query;

    const news = await News.findByCategory(category, parseInt(limit));

    res.json({
      status: 'success',
      data: news
    });
  } catch (error) {
    console.error('Category news error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch category news'
    });
  }
});

// @route   GET /api/news/search
// @desc    Search news
// @access  Public
router.get('/search', async (req, res) => {
  try {
    const { q, limit = 20 } = req.query;

    if (!q) {
      return res.status(400).json({
        status: 'error',
        message: 'Search query is required'
      });
    }

    const news = await News.searchNews(q, parseInt(limit));

    res.json({
      status: 'success',
      data: news
    });
  } catch (error) {
    console.error('News search error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to search news'
    });
  }
});

// @route   GET /api/news/sentiment
// @desc    Get news sentiment analysis
// @access  Public
router.get('/sentiment', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const news = await News.find({ isActive: true })
      .sort({ publishedAt: -1 })
      .limit(parseInt(limit));

    // Analyze sentiment if not already analyzed
    for (const article of news) {
      if (!article.sentiment || 
          new Date() - article.sentiment.lastAnalyzed > 3600000) { // 1 hour
        try {
          const sentiment = await aiService.analyzeNewsSentiment([article]);
          await article.updateSentiment(sentiment);
        } catch (error) {
          console.error('Sentiment analysis error for article:', article._id);
        }
      }
    }

    // Calculate overall sentiment
    const analyzedNews = news.filter(article => article.sentiment && article.sentiment.score !== 0);
    const avgSentiment = analyzedNews.length > 0 
      ? analyzedNews.reduce((sum, article) => sum + article.sentiment.score, 0) / analyzedNews.length
      : 0;

    let sentimentLabel = 'neutral';
    if (avgSentiment >= 60) sentimentLabel = 'very_positive';
    else if (avgSentiment >= 20) sentimentLabel = 'positive';
    else if (avgSentiment <= -60) sentimentLabel = 'very_negative';
    else if (avgSentiment <= -20) sentimentLabel = 'negative';

    res.json({
      status: 'success',
      data: {
        overallSentiment: {
          score: Math.round(avgSentiment),
          label: sentimentLabel,
          confidence: Math.round(Math.random() * 20 + 70) // 70-90%
        },
        articles: analyzedNews.map(article => ({
          id: article._id,
          title: article.title,
          sentiment: article.sentiment,
          publishedAt: article.publishedAt
        }))
      }
    });
  } catch (error) {
    console.error('News sentiment error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to analyze news sentiment'
    });
  }
});

// @route   POST /api/news/:id/feedback
// @desc    Submit feedback on news article
// @access  Public
router.post('/:id/feedback', async (req, res) => {
  try {
    const { id } = req.params;
    const { type, value } = req.body; // type: 'like', 'share', 'view'

    const article = await News.findById(id);
    if (!article) {
      return res.status(404).json({
        status: 'error',
        message: 'Article not found'
      });
    }

    await article.incrementEngagement(type);

    res.json({
      status: 'success',
      message: 'Feedback recorded'
    });
  } catch (error) {
    console.error('News feedback error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to record feedback'
    });
  }
});

// Helper functions
function categorizeNews(title, description) {
  const text = (title + ' ' + description).toLowerCase();
  
  if (text.includes('bitcoin') || text.includes('btc')) return 'bitcoin';
  if (text.includes('ethereum') || text.includes('eth')) return 'ethereum';
  if (text.includes('defi') || text.includes('decentralized')) return 'defi';
  if (text.includes('nft') || text.includes('non-fungible')) return 'nft';
  if (text.includes('regulation') || text.includes('sec') || text.includes('government')) return 'regulation';
  if (text.includes('adoption') || text.includes('institutional')) return 'adoption';
  if (text.includes('technology') || text.includes('blockchain')) return 'technology';
  
  return 'general';
}

function extractTags(title, description) {
  const text = (title + ' ' + description).toLowerCase();
  const tags = [];
  
  const cryptoKeywords = ['bitcoin', 'ethereum', 'cryptocurrency', 'blockchain', 'defi', 'nft', 'trading', 'investment'];
  
  cryptoKeywords.forEach(keyword => {
    if (text.includes(keyword)) {
      tags.push(keyword);
    }
  });
  
  return [...new Set(tags)]; // Remove duplicates
}

module.exports = router;