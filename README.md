# 🚀 CryptoAdvisor AI - Real-time Market Intelligence

A sophisticated cryptocurrency market intelligence dashboard powered by AI insights and real-time data. Built with modern web technologies and designed for both desktop and mobile devices.

![CryptoAdvisor AI Dashboard](https://img.shields.io/badge/Status-Live-brightgreen)
![React](https://img.shields.io/badge/React-18.2.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-4.9.5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.3.0-38B2AC)

## ✨ Features

### 📊 Real-time Market Data
- **Live Cryptocurrency Prices**: Real-time price updates for top cryptocurrencies
- **Market Metrics**: Total market cap, 24h volume, and Bitcoin dominance
- **Price Charts**: Interactive price trend visualization
- **Price Ticker**: Rotating display of current crypto prices

### 🤖 AI-Powered Intelligence
- **Market Sentiment Analysis**: AI-driven sentiment scoring with confidence levels
- **Smart Insights**: AI-generated market insights with significance ratings
- **Confidence Metrics**: Detailed confidence levels and timeframes for predictions
- **Factor Analysis**: Key factors influencing market sentiment

### 📰 News & Information
- **Latest Market News**: Real-time cryptocurrency news feed
- **Source Attribution**: News sources and timestamps
- **Categorized Content**: Organized news by relevance and importance

### 🎨 User Experience
- **Dark Theme**: Professional dark theme optimized for trading environments
- **Responsive Design**: Fully responsive across all device sizes
- **Mobile-First**: Optimized mobile experience with touch-friendly interface
- **Real-time Updates**: Automatic data refresh every 30 seconds
- **Loading States**: Smooth loading animations and error handling
- **Settings Panel**: Customizable refresh intervals and preferences

## 🛠 Tech Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS with custom dark theme
- **Icons**: Lucide React icon library
- **Charts**: Recharts for data visualization
- **Data Fetching**: Axios with error handling
- **State Management**: React Context API
- **Build Tool**: Create React App
- **Package Manager**: npm

## 🚀 Getting Started

### Prerequisites

- **Node.js 16+** 
- **MongoDB Atlas account** (free tier available)
- **Firebase project** (for authentication)
- **API Keys** (see Configuration section below)

### 📋 Required API Keys

Before running the application, you need to obtain the following API keys:

1. **CoinGecko API** (Free)
   - Visit: https://www.coingecko.com/en/api
   - Sign up and get your API key
   - Free tier: 10-50 calls/minute

2. **NewsAPI** (Free)
   - Visit: https://newsapi.org/
   - Sign up and get your API key
   - Free tier: 1,000 requests/day

3. **OpenAI API** (For AI features)
   - Visit: https://platform.openai.com/
   - Sign up and get your API key
   - Free tier: $5 credit

4. **MongoDB Atlas** (Free)
   - Visit: https://www.mongodb.com/atlas
   - Create a free cluster
   - Get connection string

5. **Firebase** (Free)
   - Visit: https://firebase.google.com/
   - Create a project
   - Get config keys

### ⚙️ Configuration

1. **Backend Configuration**
   ```bash
   # Edit backend/config.env
   MONGODB_URI=your_mongodb_connection_string
   COINGECKO_API_KEY=your_coingecko_api_key
   NEWS_API_KEY=your_newsapi_key
   OPENAI_API_KEY=your_openai_api_key
   FIREBASE_API_KEY=your_firebase_api_key
   FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
   FIREBASE_PROJECT_ID=your_firebase_project_id
   ```

2. **Frontend Configuration**
   ```bash
   # Edit src/config/firebase.ts
   # Update Firebase configuration with your keys
   ```

### 🛠 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cryptoadvisor-ai
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   npm run install-backend
   ```

4. **Configure environment variables**
   - Update `backend/config.env` with your API keys
   - Update `src/config/firebase.ts` with your Firebase config

5. **Start the development servers**
   ```bash
   # Start both frontend and backend
   npm run dev
   
   # Or start them separately
   npm run backend  # Backend on port 5000
   npm start        # Frontend on port 3000
   ```

6. **Open the application**
   - Frontend: [http://localhost:3000](http://localhost:3000)
   - Backend API: [http://localhost:5000](http://localhost:5000)

### 🏗 Building for Production

```bash
# Build frontend
npm run build

# Start backend in production
cd backend
npm start
```

### 📁 Project Structure

```
cryptoadvisor-ai/
├── src/                    # Frontend React application
│   ├── components/         # React components
│   ├── context/           # React context providers
│   ├── services/          # API services
│   ├── config/            # Configuration files
│   └── pages/             # Page components
├── backend/               # Backend Node.js/Express API
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── services/          # Business logic services
│   ├── middleware/        # Express middleware
│   └── server.js          # Main server file
└── public/                # Static assets
```

## Project Structure

```
src/
├── components/          # React components
│   ├── Dashboard.tsx   # Main dashboard layout
│   ├── Header.tsx      # Navigation header
│   ├── HeroSection.tsx # Hero section with title
│   ├── KeyMetrics.tsx  # Market cap, volume, dominance
│   ├── TopCryptos.tsx  # Top cryptocurrencies list
│   ├── MarketSentiment.tsx # AI sentiment analysis
│   ├── MarketInsights.tsx  # AI market insights
│   ├── MarketNews.tsx      # News feed
│   ├── LoadingSpinner.tsx  # Loading state
│   └── ErrorMessage.tsx    # Error handling
├── context/
│   └── CryptoContext.tsx   # Global state management
├── services/
│   └── cryptoService.ts    # API integration
└── index.css              # Global styles
```

## API Integration

The application integrates with:
- **CoinGecko API**: For real-time cryptocurrency data
- **News API**: For market news (configured for development)

## Customization

### Theme Colors
Edit `tailwind.config.js` to customize the color scheme:

```javascript
colors: {
  primary: { /* Primary brand colors */ },
  dark: { /* Dark theme colors */ },
  crypto: { /* Crypto-specific colors */ }
}
```

### Data Sources
Modify `src/services/cryptoService.ts` to integrate with different APIs or add new data sources.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.