#!/bin/bash

# CryptoAdvisor AI Deployment Script
echo "🚀 Starting CryptoAdvisor AI deployment..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build the project
echo "🔨 Building the project..."
npm run build

# Check if build was successful
if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    echo "📁 Build files are in the 'build' directory"
    echo ""
    echo "🌐 To deploy:"
    echo "1. Upload the contents of the 'build' directory to your web server"
    echo "2. Configure your server to serve index.html for all routes (SPA routing)"
    echo "3. Set up HTTPS for production use"
    echo ""
    echo "🔧 For local testing:"
    echo "npm start"
else
    echo "❌ Build failed. Please check the errors above."
    exit 1
fi