const express = require('express');
const axios = require('axios');
const CryptoData = require('../models/CryptoData');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/crypto/market-data
// @desc    Get global market data
// @access  Public
router.get('/market-data', async (req, res) => {
  try {
    const response = await axios.get('https://api.coingecko.com/api/v3/global', {
      headers: {
        'x-cg-demo-api-key': process.env.COINGECKO_API_KEY
      }
    });

    const globalData = response.data.data;

    res.json({
      status: 'success',
      data: {
        marketCap: globalData.total_market_cap.usd,
        volume24h: globalData.total_volume.usd,
        btcDominance: globalData.market_cap_percentage.btc,
        ethDominance: globalData.market_cap_percentage.eth,
        activeCryptocurrencies: globalData.active_cryptocurrencies,
        markets: globalData.markets,
        marketCapChangePercentage24h: globalData.market_cap_change_percentage_24h_usd
      }
    });
  } catch (error) {
    console.error('Market data error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch market data'
    });
  }
});

// @route   GET /api/crypto/top-cryptos
// @desc    Get top cryptocurrencies
// @access  Public
router.get('/top-cryptos', async (req, res) => {
  try {
    const { page = 1, limit = 20, vs_currency = 'usd' } = req.query;

    const response = await axios.get('https://api.coingecko.com/api/v3/coins/markets', {
      params: {
        vs_currency,
        order: 'market_cap_desc',
        per_page: limit,
        page,
        sparkline: false,
        price_change_percentage: '24h,7d,30d'
      },
      headers: {
        'x-cg-demo-api-key': process.env.COINGECKO_API_KEY
      }
    });

    const cryptos = response.data.map(crypto => ({
      id: crypto.id,
      symbol: crypto.symbol.toUpperCase(),
      name: crypto.name,
      currentPrice: crypto.current_price,
      marketCap: crypto.market_cap,
      totalVolume: crypto.total_volume,
      priceChange24h: crypto.price_change_24h,
      priceChangePercentage24h: crypto.price_change_percentage_24h,
      priceChangePercentage7d: crypto.price_change_percentage_7d_in_currency,
      priceChangePercentage30d: crypto.price_change_percentage_30d_in_currency,
      marketCapRank: crypto.market_cap_rank,
      circulatingSupply: crypto.circulating_supply,
      totalSupply: crypto.total_supply,
      maxSupply: crypto.max_supply,
      ath: crypto.ath,
      athChangePercentage: crypto.ath_change_percentage,
      athDate: crypto.ath_date,
      atl: crypto.atl,
      atlChangePercentage: crypto.atl_change_percentage,
      atlDate: crypto.atl_date,
      image: crypto.image,
      lastUpdated: crypto.last_updated
    }));

    res.json({
      status: 'success',
      data: cryptos
    });
  } catch (error) {
    console.error('Top cryptos error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch top cryptocurrencies'
    });
  }
});

// @route   GET /api/crypto/crypto/:id
// @desc    Get specific cryptocurrency details
// @access  Public
router.get('/crypto/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { vs_currency = 'usd', days = 7 } = req.query;

    // Get basic info
    const basicResponse = await axios.get(`https://api.coingecko.com/api/v3/coins/${id}`, {
      params: {
        localization: false,
        tickers: false,
        market_data: true,
        community_data: false,
        developer_data: false,
        sparkline: false
      },
      headers: {
        'x-cg-demo-api-key': process.env.COINGECKO_API_KEY
      }
    });

    // Get price history
    const historyResponse = await axios.get(`https://api.coingecko.com/api/v3/coins/${id}/market_chart`, {
      params: {
        vs_currency,
        days,
        interval: days <= 1 ? 'hourly' : 'daily'
      },
      headers: {
        'x-cg-demo-api-key': process.env.COINGECKO_API_KEY
      }
    });

    const crypto = basicResponse.data;
    const priceHistory = historyResponse.data.prices.map(([timestamp, price]) => ({
      timestamp: new Date(timestamp),
      price
    }));

    const cryptoData = {
      id: crypto.id,
      symbol: crypto.symbol.toUpperCase(),
      name: crypto.name,
      description: crypto.description.en,
      currentPrice: crypto.market_data.current_price.usd,
      marketCap: crypto.market_data.market_cap.usd,
      totalVolume: crypto.market_data.total_volume.usd,
      priceChange24h: crypto.market_data.price_change_24h,
      priceChangePercentage24h: crypto.market_data.price_change_percentage_24h,
      marketCapRank: crypto.market_cap_rank,
      circulatingSupply: crypto.market_data.circulating_supply,
      totalSupply: crypto.market_data.total_supply,
      maxSupply: crypto.market_data.max_supply,
      ath: crypto.market_data.ath.usd,
      athChangePercentage: crypto.market_data.ath_change_percentage.usd,
      athDate: crypto.market_data.ath_date.usd,
      atl: crypto.market_data.atl.usd,
      atlChangePercentage: crypto.market_data.atl_change_percentage.usd,
      atlDate: crypto.market_data.atl_date.usd,
      image: crypto.image.large,
      priceHistory,
      lastUpdated: crypto.last_updated
    };

    res.json({
      status: 'success',
      data: cryptoData
    });
  } catch (error) {
    console.error('Crypto details error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch cryptocurrency details'
    });
  }
});

// @route   GET /api/crypto/search
// @desc    Search cryptocurrencies
// @access  Public
router.get('/search', async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        status: 'error',
        message: 'Search query is required'
      });
    }

    const response = await axios.get('https://api.coingecko.com/api/v3/search', {
      params: { query },
      headers: {
        'x-cg-demo-api-key': process.env.COINGECKO_API_KEY
      }
    });

    const results = response.data.coins.map(coin => ({
      id: coin.id,
      name: coin.name,
      symbol: coin.symbol.toUpperCase(),
      marketCapRank: coin.market_cap_rank,
      image: coin.thumb
    }));

    res.json({
      status: 'success',
      data: results
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to search cryptocurrencies'
    });
  }
});

// @route   GET /api/crypto/trending
// @desc    Get trending cryptocurrencies
// @access  Public
router.get('/trending', async (req, res) => {
  try {
    const response = await axios.get('https://api.coingecko.com/api/v3/search/trending', {
      headers: {
        'x-cg-demo-api-key': process.env.COINGECKO_API_KEY
      }
    });

    const trending = response.data.coins.map(coin => ({
      id: coin.item.id,
      name: coin.item.name,
      symbol: coin.item.symbol.toUpperCase(),
      marketCapRank: coin.item.market_cap_rank,
      image: coin.item.thumb,
      score: coin.item.score
    }));

    res.json({
      status: 'success',
      data: trending
    });
  } catch (error) {
    console.error('Trending error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch trending cryptocurrencies'
    });
  }
});

// @route   GET /api/crypto/sentiment/:id
// @desc    Get cryptocurrency sentiment analysis
// @access  Public
router.get('/sentiment/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;

    // Try to get from database first
    let cryptoData = await CryptoData.findOne({ id });
    
    if (!cryptoData || !cryptoData.sentiment || 
        new Date() - cryptoData.sentiment.lastUpdated > 3600000) { // 1 hour
      
      // Generate mock sentiment data (in production, use AI service)
      const sentimentScore = Math.random() * 200 - 100; // -100 to 100
      const confidence = Math.random() * 40 + 60; // 60-100
      
      let label = 'neutral';
      if (sentimentScore >= 60) label = 'very_bullish';
      else if (sentimentScore >= 20) label = 'bullish';
      else if (sentimentScore <= -60) label = 'very_bearish';
      else if (sentimentScore <= -20) label = 'bearish';

      const sentimentData = {
        score: Math.round(sentimentScore),
        label,
        confidence: Math.round(confidence),
        factors: [
          { name: 'Technical Analysis', impact: Math.random() * 20 + 10, description: 'Price momentum indicators' },
          { name: 'Market Sentiment', impact: Math.random() * 20 + 10, description: 'Social media and news sentiment' },
          { name: 'Volume Analysis', impact: Math.random() * 20 + 10, description: 'Trading volume patterns' },
          { name: 'Institutional Interest', impact: Math.random() * 20 + 10, description: 'Large investor activity' }
        ]
      };

      if (cryptoData) {
        await cryptoData.updateSentiment(sentimentData);
      } else {
        cryptoData = new CryptoData({
          id,
          symbol: id.toUpperCase(),
          name: id,
          currentPrice: 0,
          marketCap: 0,
          totalVolume: 0,
          priceChange24h: 0,
          priceChangePercentage24h: 0,
          marketCapRank: 0
        });
        await cryptoData.updateSentiment(sentimentData);
      }
    }

    res.json({
      status: 'success',
      data: cryptoData.sentiment
    });
  } catch (error) {
    console.error('Sentiment error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch sentiment analysis'
    });
  }
});

module.exports = router;