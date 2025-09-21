const express = require('express');
const User = require('../models/User');
const CryptoData = require('../models/CryptoData');

const router = express.Router();

// @route   GET /api/users/portfolio
// @desc    Get user portfolio
// @access  Private
router.get('/portfolio', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // Update portfolio values with current prices
    await user.updatePortfolioValue();

    res.json({
      status: 'success',
      data: {
        portfolio: user.portfolio,
        summary: user.portfolioSummary
      }
    });
  } catch (error) {
    console.error('Portfolio error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch portfolio'
    });
  }
});

// @route   POST /api/users/portfolio/add
// @desc    Add cryptocurrency to portfolio
// @access  Private
router.post('/portfolio/add', async (req, res) => {
  try {
    const { cryptoId, amount, averagePrice } = req.body;

    if (!cryptoId || !amount || !averagePrice) {
      return res.status(400).json({
        status: 'error',
        message: 'cryptoId, amount, and averagePrice are required'
      });
    }

    // Get current crypto data
    const cryptoData = await CryptoData.findOne({ id: cryptoId });
    if (!cryptoData) {
      return res.status(404).json({
        status: 'error',
        message: 'Cryptocurrency not found'
      });
    }

    const user = await User.findById(req.user._id);
    
    // Check if already in portfolio
    const existingHolding = user.portfolio.holdings.find(
      holding => holding.cryptoId === cryptoId
    );

    if (existingHolding) {
      // Update existing holding
      const totalAmount = existingHolding.amount + amount;
      const totalCost = (existingHolding.amount * existingHolding.averagePrice) + (amount * averagePrice);
      const newAveragePrice = totalCost / totalAmount;

      existingHolding.amount = totalAmount;
      existingHolding.averagePrice = newAveragePrice;
      existingHolding.currentPrice = cryptoData.currentPrice;
      existingHolding.value = totalAmount * cryptoData.currentPrice;
      existingHolding.profit = existingHolding.value - totalCost;
      existingHolding.profitPercentage = totalCost > 0 ? 
        ((existingHolding.value - totalCost) / totalCost) * 100 : 0;
    } else {
      // Add new holding
      user.portfolio.holdings.push({
        cryptoId,
        symbol: cryptoData.symbol,
        name: cryptoData.name,
        amount,
        averagePrice,
        currentPrice: cryptoData.currentPrice,
        value: amount * cryptoData.currentPrice,
        profit: (amount * cryptoData.currentPrice) - (amount * averagePrice),
        profitPercentage: averagePrice > 0 ? 
          ((cryptoData.currentPrice - averagePrice) / averagePrice) * 100 : 0
      });
    }

    await user.updatePortfolioValue();

    res.json({
      status: 'success',
      message: 'Cryptocurrency added to portfolio',
      data: {
        portfolio: user.portfolio
      }
    });
  } catch (error) {
    console.error('Add to portfolio error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to add to portfolio'
    });
  }
});

// @route   PUT /api/users/portfolio/:holdingId
// @desc    Update portfolio holding
// @access  Private
router.put('/portfolio/:holdingId', async (req, res) => {
  try {
    const { holdingId } = req.params;
    const { amount, averagePrice } = req.body;

    const user = await User.findById(req.user._id);
    const holding = user.portfolio.holdings.id(holdingId);

    if (!holding) {
      return res.status(404).json({
        status: 'error',
        message: 'Holding not found'
      });
    }

    if (amount !== undefined) holding.amount = amount;
    if (averagePrice !== undefined) holding.averagePrice = averagePrice;

    await user.updatePortfolioValue();

    res.json({
      status: 'success',
      message: 'Portfolio holding updated',
      data: {
        portfolio: user.portfolio
      }
    });
  } catch (error) {
    console.error('Update portfolio error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update portfolio'
    });
  }
});

// @route   DELETE /api/users/portfolio/:holdingId
// @desc    Remove from portfolio
// @access  Private
router.delete('/portfolio/:holdingId', async (req, res) => {
  try {
    const { holdingId } = req.params;

    const user = await User.findById(req.user._id);
    user.portfolio.holdings = user.portfolio.holdings.filter(
      holding => holding._id.toString() !== holdingId
    );

    await user.updatePortfolioValue();

    res.json({
      status: 'success',
      message: 'Holding removed from portfolio',
      data: {
        portfolio: user.portfolio
      }
    });
  } catch (error) {
    console.error('Remove from portfolio error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to remove from portfolio'
    });
  }
});

// @route   GET /api/users/watchlist
// @desc    Get user watchlist
// @access  Private
router.get('/watchlist', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // Get current prices for watchlist items
    const watchlistWithPrices = await Promise.all(
      user.watchlist.map(async (item) => {
        try {
          const cryptoData = await CryptoData.findOne({ id: item.cryptoId });
          return {
            ...item.toObject(),
            currentPrice: cryptoData?.currentPrice || 0,
            priceChange24h: cryptoData?.priceChangePercentage24h || 0
          };
        } catch (error) {
          return item;
        }
      })
    );

    res.json({
      status: 'success',
      data: watchlistWithPrices
    });
  } catch (error) {
    console.error('Watchlist error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch watchlist'
    });
  }
});

// @route   POST /api/users/watchlist/add
// @desc    Add to watchlist
// @access  Private
router.post('/watchlist/add', async (req, res) => {
  try {
    const { cryptoId, symbol, name } = req.body;

    if (!cryptoId || !symbol || !name) {
      return res.status(400).json({
        status: 'error',
        message: 'cryptoId, symbol, and name are required'
      });
    }

    const user = await User.findById(req.user._id);
    await user.addToWatchlist({ cryptoId, symbol, name });

    res.json({
      status: 'success',
      message: 'Added to watchlist',
      data: {
        watchlist: user.watchlist
      }
    });
  } catch (error) {
    console.error('Add to watchlist error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to add to watchlist'
    });
  }
});

// @route   DELETE /api/users/watchlist/:cryptoId
// @desc    Remove from watchlist
// @access  Private
router.delete('/watchlist/:cryptoId', async (req, res) => {
  try {
    const { cryptoId } = req.params;

    const user = await User.findById(req.user._id);
    await user.removeFromWatchlist(cryptoId);

    res.json({
      status: 'success',
      message: 'Removed from watchlist',
      data: {
        watchlist: user.watchlist
      }
    });
  } catch (error) {
    console.error('Remove from watchlist error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to remove from watchlist'
    });
  }
});

// @route   GET /api/users/alerts
// @desc    Get user price alerts
// @access  Private
router.get('/alerts', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    res.json({
      status: 'success',
      data: user.priceAlerts
    });
  } catch (error) {
    console.error('Alerts error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch alerts'
    });
  }
});

// @route   POST /api/users/alerts
// @desc    Create price alert
// @access  Private
router.post('/alerts', async (req, res) => {
  try {
    const { cryptoId, symbol, name, targetPrice, condition } = req.body;

    if (!cryptoId || !symbol || !name || !targetPrice || !condition) {
      return res.status(400).json({
        status: 'error',
        message: 'cryptoId, symbol, name, targetPrice, and condition are required'
      });
    }

    const user = await User.findById(req.user._id);
    await user.addPriceAlert({
      cryptoId,
      symbol,
      name,
      targetPrice,
      condition
    });

    res.json({
      status: 'success',
      message: 'Price alert created',
      data: {
        alerts: user.priceAlerts
      }
    });
  } catch (error) {
    console.error('Create alert error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create price alert'
    });
  }
});

// @route   DELETE /api/users/alerts/:alertId
// @desc    Delete price alert
// @access  Private
router.delete('/alerts/:alertId', async (req, res) => {
  try {
    const { alertId } = req.params;

    const user = await User.findById(req.user._id);
    await user.removePriceAlert(alertId);

    res.json({
      status: 'success',
      message: 'Price alert deleted',
      data: {
        alerts: user.priceAlerts
      }
    });
  } catch (error) {
    console.error('Delete alert error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete price alert'
    });
  }
});

// @route   GET /api/users/dashboard
// @desc    Get user dashboard data
// @access  Private
router.get('/dashboard', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // Update portfolio values
    await user.updatePortfolioValue();

    // Get recent activity (mock data for now)
    const recentActivity = [
      {
        type: 'portfolio_update',
        message: 'Portfolio value updated',
        timestamp: new Date(),
        value: user.portfolio.totalValue
      },
      {
        type: 'alert_triggered',
        message: 'Bitcoin price alert triggered',
        timestamp: new Date(Date.now() - 3600000),
        value: 50000
      }
    ];

    res.json({
      status: 'success',
      data: {
        user: {
          uid: user.uid,
          displayName: user.displayName,
          photoURL: user.photoURL,
          preferences: user.preferences,
          subscription: user.subscription
        },
        portfolio: user.portfolio,
        watchlist: user.watchlist.slice(0, 5), // Top 5 watchlist items
        alerts: user.priceAlerts.filter(alert => alert.isActive),
        recentActivity
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch dashboard data'
    });
  }
});

module.exports = router;