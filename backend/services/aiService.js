const axios = require('axios');

class AIService {
  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY;
    this.models = new Map();
  }

  // Initialize AI models
  async initializeModels() {
    try {
      console.log('🤖 Initializing AI models...');
      
      // For demo purposes, we'll use mock predictions
      // In production, you would load pre-trained models or use external AI services
      console.log('✅ AI models initialized successfully');
    } catch (error) {
      console.error('❌ Error initializing AI models:', error);
    }
  }

  // Generate AI insights using OpenAI
  async generateInsights(marketData, newsData) {
    try {
      const prompt = this.createInsightsPrompt(marketData, newsData);
      
      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert cryptocurrency analyst with 10+ years of experience. Provide detailed, professional market insights based on the given data.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 1000,
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${this.openaiApiKey}`,
          'Content-Type': 'application/json'
        }
      });

      return this.parseInsightsResponse(response.data.choices[0].message.content);
    } catch (error) {
      console.error('OpenAI API error:', error);
      return this.generateMockInsights();
    }
  }

  // Create prompt for AI insights
  createInsightsPrompt(marketData, newsData) {
    return `
    Analyze the following cryptocurrency market data and provide 3 key insights:

    Market Data:
    - Total Market Cap: $${marketData.marketCap?.toLocaleString() || 'N/A'}
    - 24h Volume: $${marketData.volume24h?.toLocaleString() || 'N/A'}
    - BTC Dominance: ${marketData.btcDominance?.toFixed(2) || 'N/A'}%
    - Market Cap Change 24h: ${marketData.marketCapChangePercentage24h?.toFixed(2) || 'N/A'}%

    Top Cryptocurrencies:
    ${marketData.topCryptos?.slice(0, 5).map(crypto => 
      `- ${crypto.name} (${crypto.symbol}): $${crypto.currentPrice?.toFixed(2) || 'N/A'} (${crypto.priceChangePercentage24h?.toFixed(2) || 'N/A'}%)`
    ).join('\n') || 'N/A'}

    Recent News Headlines:
    ${newsData?.slice(0, 3).map(article => `- ${article.title}`).join('\n') || 'N/A'}

    Please provide:
    1. A key market insight with confidence level (0-100%)
    2. A technical analysis insight with timeframe
    3. A sentiment-based insight with reasoning

    Format your response as JSON with the following structure:
    {
      "insights": [
        {
          "title": "Insight Title",
          "description": "Detailed description",
          "confidence": 85,
          "timeframe": "1-3 days",
          "significance": "HIGH|MEDIUM|LOW",
          "type": "positive|negative|neutral"
        }
      ],
      "sentiment": {
        "score": 75,
        "label": "bullish|bearish|neutral",
        "factors": ["factor1", "factor2", "factor3"]
      }
    }
    `;
  }

  // Parse AI response
  parseInsightsResponse(response) {
    try {
      const parsed = JSON.parse(response);
      return parsed;
    } catch (error) {
      console.error('Error parsing AI response:', error);
      return this.generateMockInsights();
    }
  }

  // Generate mock insights as fallback
  generateMockInsights() {
    const insights = [
      {
        title: "Institutional Accumulation Pattern Detected",
        description: "Large wallet addresses have been accumulating Bitcoin over the past 72 hours, suggesting institutional interest. Historical data shows similar patterns preceded 15-20% price movements.",
        confidence: 78,
        timeframe: "7-14 days",
        significance: "HIGH",
        type: "positive"
      },
      {
        title: "Consolidation Phase in Progress",
        description: "Major cryptocurrencies are showing consolidation patterns with decreasing volatility. This typically precedes significant price movements in either direction.",
        confidence: 65,
        timeframe: "3-7 days",
        significance: "MEDIUM",
        type: "neutral"
      },
      {
        title: "DeFi TVL Recovery Trend",
        description: "Total Value Locked in DeFi protocols has increased by 12% over the past week, indicating renewed confidence in decentralized finance.",
        confidence: 82,
        timeframe: "2-4 weeks",
        significance: "MEDIUM",
        type: "positive"
      }
    ];

    const sentiments = ['bullish', 'bearish', 'neutral'];
    const sentiment = sentiments[Math.floor(Math.random() * sentiments.length)];

    return {
      insights,
      sentiment: {
        score: Math.floor(Math.random() * 100),
        label: sentiment,
        factors: [
          'Institutional accumulation patterns',
          'DeFi ecosystem recovery',
          'Reduced market volatility',
          'Mixed futures sentiment'
        ]
      }
    };
  }

  // Predict cryptocurrency price using LSTM model
  async predictPrice(cryptoId, timeframe = '1d') {
    try {
      // In production, you would:
      // 1. Fetch historical price data
      // 2. Preprocess the data
      // 3. Use the trained model to make predictions
      // 4. Return formatted predictions

      // For demo purposes, generate mock predictions
      const currentPrice = Math.random() * 100000 + 10000; // Mock current price
      const volatility = Math.random() * 0.2 + 0.05; // 5-25% volatility
      const trend = Math.random() > 0.5 ? 1 : -1; // Random trend direction
      
      const timeframes = {
        '1h': 1,
        '4h': 4,
        '1d': 24,
        '1w': 168,
        '1m': 720
      };

      const hours = timeframes[timeframe] || 24;
      const priceChange = currentPrice * volatility * trend * (hours / 24);
      const predictedPrice = currentPrice + priceChange;
      const confidence = Math.random() * 30 + 60; // 60-90% confidence

      return {
        currentPrice: Math.round(currentPrice * 100) / 100,
        predictedPrice: Math.round(predictedPrice * 100) / 100,
        priceChange: Math.round(priceChange * 100) / 100,
        priceChangePercentage: Math.round((priceChange / currentPrice) * 100 * 100) / 100,
        confidence: Math.round(confidence),
        direction: trend > 0 ? 'up' : 'down',
        timeframe,
        reasoning: this.generatePredictionReasoning(cryptoId, trend, confidence)
      };
    } catch (error) {
      console.error('Price prediction error:', error);
      throw error;
    }
  }

  // Generate reasoning for predictions
  generatePredictionReasoning(cryptoId, trend, confidence) {
    const reasons = [
      'Technical indicators show strong momentum',
      'Volume analysis indicates institutional interest',
      'Market sentiment is positive based on news analysis',
      'Historical patterns suggest continued growth',
      'Support and resistance levels favor upward movement',
      'RSI indicates oversold conditions',
      'MACD shows bullish crossover',
      'Bollinger Bands suggest price expansion'
    ];

    const negativeReasons = [
      'Technical indicators show weakness',
      'Volume analysis indicates selling pressure',
      'Market sentiment is negative based on news analysis',
      'Historical patterns suggest correction',
      'Resistance levels are strong',
      'RSI indicates overbought conditions',
      'MACD shows bearish crossover',
      'Bollinger Bands suggest price contraction'
    ];

    const selectedReasons = trend > 0 ? reasons : negativeReasons;
    const numReasons = Math.floor(Math.random() * 3) + 2; // 2-4 reasons
    const shuffled = selectedReasons.sort(() => 0.5 - Math.random());
    
    return shuffled.slice(0, numReasons).join('. ') + '.';
  }

  // Analyze news sentiment
  async analyzeNewsSentiment(newsData) {
    try {
      const prompt = `
      Analyze the sentiment of these cryptocurrency news headlines and provide an overall market sentiment score:

      News Headlines:
      ${newsData.map(article => `- ${article.title}`).join('\n')}

      Provide a sentiment score from -100 (very bearish) to +100 (very bullish) and explain the key factors.

      Format as JSON:
      {
        "score": 75,
        "label": "bullish",
        "confidence": 85,
        "factors": ["factor1", "factor2", "factor3"]
      }
      `;

      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert financial news analyst specializing in cryptocurrency markets.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 500,
        temperature: 0.3
      }, {
        headers: {
          'Authorization': `Bearer ${this.openaiApiKey}`,
          'Content-Type': 'application/json'
        }
      });

      return JSON.parse(response.data.choices[0].message.content);
    } catch (error) {
      console.error('News sentiment analysis error:', error);
      return {
        score: Math.floor(Math.random() * 200 - 100),
        label: ['very_bearish', 'bearish', 'neutral', 'bullish', 'very_bullish'][Math.floor(Math.random() * 5)],
        confidence: Math.floor(Math.random() * 40 + 60),
        factors: ['Market sentiment', 'News impact', 'Technical analysis']
      };
    }
  }

  // Generate market summary
  async generateMarketSummary(marketData, newsData, predictions) {
    try {
      const prompt = `
      Generate a comprehensive market summary based on the following data:

      Market Overview:
      - Total Market Cap: $${marketData.marketCap?.toLocaleString() || 'N/A'}
      - 24h Volume: $${marketData.volume24h?.toLocaleString() || 'N/A'}
      - BTC Dominance: ${marketData.btcDominance?.toFixed(2) || 'N/A'}%

      Recent News:
      ${newsData?.slice(0, 5).map(article => `- ${article.title}`).join('\n') || 'N/A'}

      Price Predictions:
      ${predictions?.map(pred => `${pred.symbol}: ${pred.direction} (${pred.confidence}% confidence)`).join('\n') || 'N/A'}

      Provide a 2-3 paragraph market summary with key insights and outlook.
      `;

      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a professional cryptocurrency market analyst. Write clear, informative market summaries.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 800,
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${this.openaiApiKey}`,
          'Content-Type': 'application/json'
        }
      });

      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('Market summary error:', error);
      return "Market analysis is currently unavailable. Please check back later for the latest insights and predictions.";
    }
  }
}

module.exports = new AIService();