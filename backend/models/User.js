const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  displayName: {
    type: String,
    required: true,
    trim: true
  },
  photoURL: {
    type: String,
    default: ''
  },
  preferences: {
    theme: {
      type: String,
      enum: ['dark', 'light', 'auto'],
      default: 'dark'
    },
    currency: {
      type: String,
      default: 'USD'
    },
    refreshInterval: {
      type: Number,
      default: 30
    },
    notifications: {
      priceAlerts: {
        type: Boolean,
        default: true
      },
      newsUpdates: {
        type: Boolean,
        default: true
      },
      predictions: {
        type: Boolean,
        default: true
      }
    }
  },
  portfolio: {
    totalValue: {
      type: Number,
      default: 0
    },
    totalProfit: {
      type: Number,
      default: 0
    },
    totalProfitPercentage: {
      type: Number,
      default: 0
    },
    holdings: [{
      cryptoId: String,
      symbol: String,
      name: String,
      amount: Number,
      averagePrice: Number,
      currentPrice: Number,
      value: Number,
      profit: Number,
      profitPercentage: Number,
      addedAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  watchlist: [{
    cryptoId: String,
    symbol: String,
    name: String,
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  priceAlerts: [{
    cryptoId: String,
    symbol: String,
    name: String,
    targetPrice: Number,
    condition: {
      type: String,
      enum: ['above', 'below'],
      default: 'above'
    },
    isActive: {
      type: Boolean,
      default: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'premium', 'pro'],
      default: 'free'
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: Date,
    isActive: {
      type: Boolean,
      default: true
    }
  },
  lastLogin: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better performance
userSchema.index({ email: 1 });
userSchema.index({ uid: 1 });
userSchema.index({ 'portfolio.holdings.cryptoId': 1 });
userSchema.index({ 'watchlist.cryptoId': 1 });

// Virtual for portfolio summary
userSchema.virtual('portfolioSummary').get(function() {
  const holdings = this.portfolio.holdings;
  const totalValue = holdings.reduce((sum, holding) => sum + holding.value, 0);
  const totalCost = holdings.reduce((sum, holding) => sum + (holding.amount * holding.averagePrice), 0);
  const totalProfit = totalValue - totalCost;
  const totalProfitPercentage = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;
  
  return {
    totalValue,
    totalCost,
    totalProfit,
    totalProfitPercentage,
    holdingsCount: holdings.length
  };
});

// Methods
userSchema.methods.updatePortfolioValue = async function() {
  const holdings = this.portfolio.holdings;
  let totalValue = 0;
  let totalCost = 0;
  
  for (let holding of holdings) {
    // This would typically fetch current price from API
    // For now, we'll use the stored currentPrice
    holding.value = holding.amount * holding.currentPrice;
    holding.profit = holding.value - (holding.amount * holding.averagePrice);
    holding.profitPercentage = holding.averagePrice > 0 ? 
      ((holding.currentPrice - holding.averagePrice) / holding.averagePrice) * 100 : 0;
    
    totalValue += holding.value;
    totalCost += holding.amount * holding.averagePrice;
  }
  
  this.portfolio.totalValue = totalValue;
  this.portfolio.totalProfit = totalValue - totalCost;
  this.portfolio.totalProfitPercentage = totalCost > 0 ? 
    ((totalValue - totalCost) / totalCost) * 100 : 0;
  
  return this.save();
};

userSchema.methods.addToWatchlist = function(cryptoData) {
  const existingIndex = this.watchlist.findIndex(
    item => item.cryptoId === cryptoData.cryptoId
  );
  
  if (existingIndex === -1) {
    this.watchlist.push({
      cryptoId: cryptoData.cryptoId,
      symbol: cryptoData.symbol,
      name: cryptoData.name,
      addedAt: new Date()
    });
    return this.save();
  }
  return Promise.resolve(this);
};

userSchema.methods.removeFromWatchlist = function(cryptoId) {
  this.watchlist = this.watchlist.filter(item => item.cryptoId !== cryptoId);
  return this.save();
};

userSchema.methods.addPriceAlert = function(alertData) {
  this.priceAlerts.push({
    cryptoId: alertData.cryptoId,
    symbol: alertData.symbol,
    name: alertData.name,
    targetPrice: alertData.targetPrice,
    condition: alertData.condition,
    createdAt: new Date()
  });
  return this.save();
};

userSchema.methods.removePriceAlert = function(alertId) {
  this.priceAlerts = this.priceAlerts.filter(alert => alert._id.toString() !== alertId);
  return this.save();
};

module.exports = mongoose.model('User', userSchema);