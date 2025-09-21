const mongoose = require('mongoose');

const cryptoDataSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  symbol: {
    type: String,
    required: true,
    uppercase: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    index: true
  },
  currentPrice: {
    type: Number,
    required: true
  },
  marketCap: {
    type: Number,
    required: true
  },
  totalVolume: {
    type: Number,
    required: true
  },
  priceChange24h: {
    type: Number,
    required: true
  },
  priceChangePercentage24h: {
    type: Number,
    required: true
  },
  marketCapRank: {
    type: Number,
    required: true
  },
  circulatingSupply: {
    type: Number,
    default: 0
  },
  totalSupply: {
    type: Number,
    default: 0
  },
  maxSupply: {
    type: Number,
    default: null
  },
  ath: {
    type: Number,
    default: 0
  },
  athChangePercentage: {
    type: Number,
    default: 0
  },
  athDate: {
    type: Date,
    default: null
  },
  atl: {
    type: Number,
    default: 0
  },
  atlChangePercentage: {
    type: Number,
    default: 0
  },
  atlDate: {
    type: Date,
    default: null
  },
  priceHistory: [{
    timestamp: {
      type: Date,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    volume: {
      type: Number,
      required: true
    },
    marketCap: {
      type: Number,
      required: true
    }
  }],
  technicalIndicators: {
    rsi: {
      type: Number,
      default: null
    },
    macd: {
      type: Number,
      default: null
    },
    bollingerBands: {
      upper: { type: Number, default: null },
      middle: { type: Number, default: null },
      lower: { type: Number, default: null }
    },
    movingAverages: {
      sma20: { type: Number, default: null },
      sma50: { type: Number, default: null },
      sma200: { type: Number, default: null },
      ema12: { type: Number, default: null },
      ema26: { type: Number, default: null }
    }
  },
  sentiment: {
    score: {
      type: Number,
      default: 0,
      min: -100,
      max: 100
    },
    label: {
      type: String,
      enum: ['very_bearish', 'bearish', 'neutral', 'bullish', 'very_bullish'],
      default: 'neutral'
    },
    confidence: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    factors: [{
      name: String,
      impact: Number,
      description: String
    }],
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  predictions: [{
    timeframe: {
      type: String,
      enum: ['1h', '4h', '1d', '1w', '1m'],
      required: true
    },
    predictedPrice: {
      type: Number,
      required: true
    },
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    direction: {
      type: String,
      enum: ['up', 'down', 'sideways'],
      required: true
    },
    reasoning: {
      type: String,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    expiresAt: {
      type: Date,
      required: true
    }
  }],
  lastUpdated: {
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
cryptoDataSchema.index({ symbol: 1 });
cryptoDataSchema.index({ marketCapRank: 1 });
cryptoDataSchema.index({ 'priceHistory.timestamp': 1 });
cryptoDataSchema.index({ lastUpdated: 1 });
cryptoDataSchema.index({ 'sentiment.score': 1 });

// Virtual for price change status
cryptoDataSchema.virtual('priceChangeStatus').get(function() {
  if (this.priceChangePercentage24h > 5) return 'very_bullish';
  if (this.priceChangePercentage24h > 1) return 'bullish';
  if (this.priceChangePercentage24h > -1) return 'neutral';
  if (this.priceChangePercentage24h > -5) return 'bearish';
  return 'very_bearish';
});

// Methods
cryptoDataSchema.methods.addPriceHistory = function(priceData) {
  this.priceHistory.push({
    timestamp: new Date(),
    price: priceData.price,
    volume: priceData.volume,
    marketCap: priceData.marketCap
  });
  
  // Keep only last 1000 records to prevent document size issues
  if (this.priceHistory.length > 1000) {
    this.priceHistory = this.priceHistory.slice(-1000);
  }
  
  return this.save();
};

cryptoDataSchema.methods.updateTechnicalIndicators = function(indicators) {
  this.technicalIndicators = {
    ...this.technicalIndicators,
    ...indicators
  };
  return this.save();
};

cryptoDataSchema.methods.addPrediction = function(predictionData) {
  this.predictions.push({
    timeframe: predictionData.timeframe,
    predictedPrice: predictionData.predictedPrice,
    confidence: predictionData.confidence,
    direction: predictionData.direction,
    reasoning: predictionData.reasoning,
    expiresAt: new Date(Date.now() + this.getTimeframeMs(predictionData.timeframe))
  });
  
  // Remove expired predictions
  this.predictions = this.predictions.filter(pred => pred.expiresAt > new Date());
  
  return this.save();
};

cryptoDataSchema.methods.getTimeframeMs = function(timeframe) {
  const timeframes = {
    '1h': 60 * 60 * 1000,
    '4h': 4 * 60 * 60 * 1000,
    '1d': 24 * 60 * 60 * 1000,
    '1w': 7 * 24 * 60 * 60 * 1000,
    '1m': 30 * 24 * 60 * 60 * 1000
  };
  return timeframes[timeframe] || 24 * 60 * 60 * 1000;
};

cryptoDataSchema.methods.updateSentiment = function(sentimentData) {
  this.sentiment = {
    score: sentimentData.score,
    label: sentimentData.label,
    confidence: sentimentData.confidence,
    factors: sentimentData.factors || [],
    lastUpdated: new Date()
  };
  return this.save();
};

module.exports = mongoose.model('CryptoData', cryptoDataSchema);