import axios from 'axios';

const COINGECKO_API = 'https://api.coingecko.com/api/v3';

// Create axios instance with timeout and error handling
const apiClient = axios.create({
  timeout: 10000,
  headers: {
    'Accept': 'application/json',
  }
});

// Mock data for development - replace with real API calls
export const cryptoService = {
  async getCryptoData() {
    try {
      // In production, use real CoinGecko API
      const response = await apiClient.get(`${COINGECKO_API}/global`);
      const globalData = response.data.data;
      
      // Get top cryptocurrencies
      const topCryptoResponse = await apiClient.get(
        `${COINGECKO_API}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false`
      );
      
      const topCryptos = topCryptoResponse.data.map((crypto: any) => ({
        id: crypto.id,
        name: crypto.name,
        symbol: crypto.symbol.toUpperCase(),
        price: crypto.current_price,
        change24h: crypto.price_change_percentage_24h || 0,
        marketCap: crypto.market_cap,
        icon: crypto.symbol.toUpperCase().substring(0, 2)
      }));

      return {
        marketCap: globalData.total_market_cap.usd,
        volume24h: globalData.total_volume.usd,
        btcDominance: globalData.market_cap_percentage.btc,
        topCryptos
      };
    } catch (error) {
      console.warn('Failed to fetch live data, using mock data:', error);
      // Fallback to mock data with some randomization for demo
      const randomFactor = 0.95 + Math.random() * 0.1; // ±5% variation
      return {
        marketCap: Math.round(3590000000000 * randomFactor),
        volume24h: Math.round(110140000000 * randomFactor),
        btcDominance: 64.3 + (Math.random() - 0.5) * 2, // ±1% variation
        topCryptos: [
          {
            id: 'bitcoin',
            name: 'Bitcoin',
            symbol: 'BTC',
            price: 116041.00 * randomFactor,
            change24h: (Math.random() - 0.5) * 4, // ±2% variation
            marketCap: 2280000000000 * randomFactor,
            icon: 'BT'
          },
          {
            id: 'ethereum',
            name: 'Ethereum',
            symbol: 'ETH',
            price: 4499.30 * randomFactor,
            change24h: (Math.random() - 0.5) * 4,
            marketCap: 540000000000 * randomFactor,
            icon: 'ET'
          },
          {
            id: 'binancecoin',
            name: 'BNB',
            symbol: 'BNB',
            price: 715.45 * randomFactor,
            change24h: (Math.random() - 0.5) * 4,
            marketCap: 110000000000 * randomFactor,
            icon: 'BN'
          },
          {
            id: 'solana',
            name: 'Solana',
            symbol: 'SOL',
            price: 245.67 * randomFactor,
            change24h: (Math.random() - 0.5) * 4,
            marketCap: 105000000000 * randomFactor,
            icon: 'SO'
          },
          {
            id: 'cardano',
            name: 'Cardano',
            symbol: 'ADA',
            price: 0.89 * randomFactor,
            change24h: (Math.random() - 0.5) * 4,
            marketCap: 31000000000 * randomFactor,
            icon: 'AD'
          }
        ]
      };
    }
  },

  async getMarketSentiment() {
    // Mock sentiment data - in production, integrate with sentiment analysis API
    return {
      score: 72.5,
      sentiment: 'Bullish' as const,
      factors: [
        'Institutional accumulation patterns',
        'DeFi ecosystem recovery',
        'Reduced market volatility',
        'Mixed futures sentiment'
      ]
    };
  },

  async getMarketInsights() {
    // Mock insights data - in production, integrate with AI analysis
    return [
      {
        id: '1',
        title: 'Institutional Accumulation Pattern Detected',
        description: 'Large wallet addresses have been accumulating Bitcoin over the past 72 hours, suggesting institutional interest. Historical data shows similar patterns preceded 15-20% price movements.',
        confidence: 78,
        timeframe: '7-14 days',
        significance: 'HIGH' as const,
        type: 'positive' as const
      },
      {
        id: '2',
        title: 'Consolidation Phase in Progress',
        description: 'Major cryptocurrencies are showing consolidation patterns with decreasing volatility. This typically precedes significant price movements in either direction.',
        confidence: 65,
        timeframe: '3-7 days',
        significance: 'MEDIUM' as const,
        type: 'neutral' as const
      },
      {
        id: '3',
        title: 'DeFi TVL Recovery Trend',
        description: 'Total Value Locked in DeFi protocols has increased by 12% over the past week, indicating renewed confidence in decentralized finance.',
        confidence: 82,
        timeframe: '2-4 weeks',
        significance: 'MEDIUM' as const,
        type: 'positive' as const
      }
    ];
  },

  async getNews() {
    // Mock news data - in production, integrate with news API
    return [
      {
        id: '1',
        title: 'Bitcoin Reaches New Monthly High Amid Institutional Interest',
        description: 'Major institutional investors continue to show strong interest in Bitcoin, driving prices to new monthly highs as market sentiment remains bullish.',
        source: 'CryptoNews',
        timestamp: '2 hours ago',
        url: '#'
      },
      {
        id: '2',
        title: 'Ethereum 2.0 Staking Rewards Hit Record Levels',
        description: 'Ethereum validators are seeing unprecedented staking rewards as network activity surges and transaction fees remain elevated.',
        source: 'DeFi Daily',
        timestamp: '4 hours ago',
        url: '#'
      },
      {
        id: '3',
        title: 'Major Bank Announces Crypto Trading Services',
        description: 'A leading traditional bank has announced plans to offer cryptocurrency trading services to its institutional clients, marking another step in mainstream adoption.',
        source: 'Financial Times',
        timestamp: '6 hours ago',
        url: '#'
      },
      {
        id: '4',
        title: 'New DeFi Protocol Launches with $100M TVL',
        description: 'A new decentralized finance protocol has launched with an impressive $100 million in total value locked within its first 24 hours.',
        source: 'DeFi Pulse',
        timestamp: '8 hours ago',
        url: '#'
      }
    ];
  }
};