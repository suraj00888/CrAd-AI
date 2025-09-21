const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    trim: true
  },
  url: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  source: {
    name: {
      type: String,
      required: true,
      index: true
    },
    url: String,
    logo: String
  },
  author: {
    type: String,
    trim: true
  },
  publishedAt: {
    type: Date,
    required: true,
    index: true
  },
  imageUrl: {
    type: String
  },
  category: {
    type: String,
    enum: ['general', 'bitcoin', 'ethereum', 'defi', 'nft', 'regulation', 'adoption', 'technology'],
    default: 'general',
    index: true
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  sentiment: {
    score: {
      type: Number,
      default: 0,
      min: -100,
      max: 100
    },
    label: {
      type: String,
      enum: ['very_negative', 'negative', 'neutral', 'positive', 'very_positive'],
      default: 'neutral'
    },
    confidence: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    keywords: [String],
    lastAnalyzed: {
      type: Date,
      default: Date.now
    }
  },
  impact: {
    level: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'low'
    },
    affectedCryptos: [{
      cryptoId: String,
      symbol: String,
      impactScore: Number
    }],
    marketImpact: {
      type: String,
      enum: ['bullish', 'bearish', 'neutral'],
      default: 'neutral'
    }
  },
  engagement: {
    views: {
      type: Number,
      default: 0
    },
    likes: {
      type: Number,
      default: 0
    },
    shares: {
      type: Number,
      default: 0
    },
    comments: {
      type: Number,
      default: 0
    }
  },
  isBreaking: {
    type: Boolean,
    default: false,
    index: true
  },
  isFeatured: {
    type: Boolean,
    default: false,
    index: true
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for better performance
newsSchema.index({ publishedAt: -1 });
newsSchema.index({ category: 1, publishedAt: -1 });
newsSchema.index({ 'sentiment.score': -1 });
newsSchema.index({ 'impact.level': 1 });
newsSchema.index({ isBreaking: 1, publishedAt: -1 });
newsSchema.index({ isFeatured: 1, publishedAt: -1 });
newsSchema.index({ tags: 1 });

// Text search index
newsSchema.index({
  title: 'text',
  description: 'text',
  content: 'text',
  tags: 'text'
});

// Virtual for time since published
newsSchema.virtual('timeSincePublished').get(function() {
  const now = new Date();
  const published = this.publishedAt;
  const diffMs = now - published;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
});

// Virtual for sentiment color
newsSchema.virtual('sentimentColor').get(function() {
  const score = this.sentiment.score;
  if (score >= 60) return 'green';
  if (score >= 20) return 'light-green';
  if (score >= -20) return 'gray';
  if (score >= -60) return 'light-red';
  return 'red';
});

// Methods
newsSchema.methods.updateSentiment = function(sentimentData) {
  this.sentiment = {
    score: sentimentData.score,
    label: sentimentData.label,
    confidence: sentimentData.confidence,
    keywords: sentimentData.keywords || [],
    lastAnalyzed: new Date()
  };
  return this.save();
};

newsSchema.methods.updateImpact = function(impactData) {
  this.impact = {
    level: impactData.level,
    affectedCryptos: impactData.affectedCryptos || [],
    marketImpact: impactData.marketImpact
  };
  return this.save();
};

newsSchema.methods.incrementEngagement = function(type) {
  if (this.engagement[type] !== undefined) {
    this.engagement[type] += 1;
    return this.save();
  }
  return Promise.resolve(this);
};

newsSchema.methods.addTag = function(tag) {
  if (!this.tags.includes(tag.toLowerCase())) {
    this.tags.push(tag.toLowerCase());
    return this.save();
  }
  return Promise.resolve(this);
};

newsSchema.methods.removeTag = function(tag) {
  this.tags = this.tags.filter(t => t !== tag.toLowerCase());
  return this.save();
};

// Static methods
newsSchema.statics.findByCategory = function(category, limit = 20) {
  return this.find({ 
    category, 
    isActive: true 
  })
  .sort({ publishedAt: -1 })
  .limit(limit);
};

newsSchema.statics.findBreakingNews = function(limit = 10) {
  return this.find({ 
    isBreaking: true, 
    isActive: true 
  })
  .sort({ publishedAt: -1 })
  .limit(limit);
};

newsSchema.statics.findFeaturedNews = function(limit = 5) {
  return this.find({ 
    isFeatured: true, 
    isActive: true 
  })
  .sort({ publishedAt: -1 })
  .limit(limit);
};

newsSchema.statics.searchNews = function(query, limit = 20) {
  return this.find({
    $text: { $search: query },
    isActive: true
  })
  .sort({ score: { $meta: 'textScore' }, publishedAt: -1 })
  .limit(limit);
};

module.exports = mongoose.model('News', newsSchema);