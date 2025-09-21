const express = require('express');
const aiService = require('../services/aiService');
const CryptoData = require('../models/CryptoData');
const { auth, requirePremium } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/predictions/insights
// @desc    Get AI market insights
// @access  Public
router.get('/insights', async (req, res) => {
  try {
    // Fetch market data
    const marketResponse = await fetch('http://localhost:5000/api/crypto/market-data');
    const marketData = await marketResponse.json();

    // Fetch news data
    const newsResponse = await fetch('http://localhost:5000/api/news/latest');
    const newsData = await newsResponse.json();

    // Generate AI insights
    const insights = await aiService.generateInsights(
      marketData.data,
      newsData.data || []
    );

    res.json({
      status: 'success',
      data: insights
    });
  } catch (error) {
    console.error('Insights error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to generate market insights'
    });
  }
});

// @route   GET /api/predictions/price/:id
// @desc    Get price prediction for specific cryptocurrency
// @access  Public
router.get('/price/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { timeframe = '1d' } = req.query;

    // Validate timeframe
    const validTimeframes = ['1h', '4h', '1d', '1w', '1m'];
    if (!validTimeframes.includes(timeframe)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid timeframe. Must be one of: 1h, 4h, 1d, 1w, 1m'
      });
    }

    // Check if we have recent prediction in database
    let cryptoData = await CryptoData.findOne({ id });
    let prediction = null;

    if (cryptoData) {
      prediction = cryptoData.predictions.find(p => 
        p.timeframe === timeframe && p.expiresAt > new Date()
      );
    }

    if (!prediction) {
      // Generate new prediction
      const predictionData = await aiService.predictPrice(id, timeframe);
      
      // Save to database
      if (cryptoData) {
        await cryptoData.addPrediction({
          timeframe,
          predictedPrice: predictionData.predictedPrice,
          confidence: predictionData.confidence,
          direction: predictionData.direction,
          reasoning: predictionData.reasoning
        });
      } else {
        // Create new crypto data entry
        cryptoData = new CryptoData({
          id,
          symbol: id.toUpperCase(),
          name: id,
          currentPrice: predictionData.currentPrice,
          marketCap: 0,
          totalVolume: 0,
          priceChange24h: 0,
          priceChangePercentage24h: 0,
          marketCapRank: 0
        });
        await cryptoData.addPrediction({
          timeframe,
          predictedPrice: predictionData.predictedPrice,
          confidence: predictionData.confidence,
          direction: predictionData.direction,
          reasoning: predictionData.reasoning
        });
      }

      prediction = {
        timeframe,
        predictedPrice: predictionData.predictedPrice,
        confidence: predictionData.confidence,
        direction: predictionData.direction,
        reasoning: predictionData.reasoning,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + getTimeframeMs(timeframe))
      };
    }

    res.json({
      status: 'success',
      data: {
        cryptoId: id,
        currentPrice: cryptoData?.currentPrice || 0,
        prediction
      }
    });
  } catch (error) {
    console.error('Price prediction error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to generate price prediction'
    });
  }
});

// @route   GET /api/predictions/bulk
// @desc    Get predictions for multiple cryptocurrencies
// @access  Premium
router.get('/bulk', requirePremium, async (req, res) => {
  try {
    const { cryptos = 'bitcoin,ethereum,binancecoin', timeframe = '1d' } = req.query;
    const cryptoIds = cryptos.split(',');

    const predictions = await Promise.all(
      cryptoIds.map(async (id) => {
        try {
          const predictionData = await aiService.predictPrice(id.trim(), timeframe);
          return {
            cryptoId: id.trim(),
            ...predictionData
          };
        } catch (error) {
          console.error(`Prediction error for ${id}:`, error);
          return {
            cryptoId: id.trim(),
            error: 'Failed to generate prediction'
          };
        }
      })
    );

    res.json({
      status: 'success',
      data: predictions
    });
  } catch (error) {
    console.error('Bulk predictions error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to generate bulk predictions'
    });
  }
});

// @route   GET /api/predictions/sentiment
// @desc    Get market sentiment analysis
// @access  Public
router.get('/sentiment', async (req, res) => {
  try {
    // Fetch recent news
    const newsResponse = await fetch('http://localhost:5000/api/news/latest?limit=10');
    const newsData = await newsResponse.json();

    // Analyze sentiment
    const sentiment = await aiService.analyzeNewsSentiment(newsData.data || []);

    res.json({
      status: 'success',
      data: sentiment
    });
  } catch (error) {
    console.error('Sentiment analysis error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to analyze market sentiment'
    });
  }
});

// @route   GET /api/predictions/summary
// @desc    Get AI-generated market summary
// @access  Public
router.get('/summary', async (req, res) => {
  try {
    // Fetch market data
    const marketResponse = await fetch('http://localhost:5000/api/crypto/market-data');
    const marketData = await marketResponse.json();

    // Fetch news data
    const newsResponse = await fetch('http://localhost:5000/api/news/latest?limit=5');
    const newsData = await newsResponse.json();

    // Fetch top crypto predictions
    const topCryptos = ['bitcoin', 'ethereum', 'binancecoin'];
    const predictions = await Promise.all(
      topCryptos.map(async (id) => {
        try {
          const prediction = await aiService.predictPrice(id, '1d');
          return {
            symbol: id.toUpperCase(),
            ...prediction
          };
        } catch (error) {
          return { symbol: id.toUpperCase(), error: 'Failed to predict' };
        }
      })
    );

    // Generate summary
    const summary = await aiService.generateMarketSummary(
      marketData.data,
      newsData.data || [],
      predictions
    );

    res.json({
      status: 'success',
      data: {
        summary,
        marketData: marketData.data,
        predictions: predictions.filter(p => !p.error)
      }
    });
  } catch (error) {
    console.error('Market summary error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to generate market summary'
    });
  }
});

// @route   POST /api/predictions/feedback
// @desc    Submit feedback on predictions
// @access  Private
router.post('/feedback', auth, async (req, res) => {
  try {
    const { predictionId, accuracy, feedback } = req.body;

    // In production, you would save feedback to database
    // and use it to improve the AI model

    res.json({
      status: 'success',
      message: 'Feedback submitted successfully'
    });
  } catch (error) {
    console.error('Feedback error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to submit feedback'
    });
  }
});

// Helper function to get timeframe in milliseconds
function getTimeframeMs(timeframe) {
  const timeframes = {
    '1h': 60 * 60 * 1000,
    '4h': 4 * 60 * 60 * 1000,
    '1d': 24 * 60 * 60 * 1000,
    '1w': 7 * 24 * 60 * 60 * 1000,
    '1m': 30 * 24 * 60 * 60 * 1000
  };
  return timeframes[timeframe] || 24 * 60 * 60 * 1000;
}

module.exports = router;