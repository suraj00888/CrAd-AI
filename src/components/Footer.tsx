import React from 'react';
import { Heart, Github, Twitter, Linkedin } from 'lucide-react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-dark-800/50 backdrop-blur-sm border-t border-dark-700 mt-16">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white">CryptoAdvisor AI</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Real-time cryptocurrency market intelligence powered by AI insights and comprehensive data analysis.
            </p>
            <div className="flex space-x-4">
              <button className="text-gray-400 hover:text-white transition-colors duration-200">
                <Github className="w-5 h-5" />
              </button>
              <button className="text-gray-400 hover:text-white transition-colors duration-200">
                <Twitter className="w-5 h-5" />
              </button>
              <button className="text-gray-400 hover:text-white transition-colors duration-200">
                <Linkedin className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Features */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white">Features</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><button className="hover:text-white transition-colors duration-200">Real-time Data</button></li>
              <li><button className="hover:text-white transition-colors duration-200">AI Insights</button></li>
              <li><button className="hover:text-white transition-colors duration-200">Market Sentiment</button></li>
              <li><button className="hover:text-white transition-colors duration-200">News Feed</button></li>
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white">Resources</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><button className="hover:text-white transition-colors duration-200">Documentation</button></li>
              <li><button className="hover:text-white transition-colors duration-200">API Reference</button></li>
              <li><button className="hover:text-white transition-colors duration-200">Support</button></li>
              <li><button className="hover:text-white transition-colors duration-200">Blog</button></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white">Legal</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><button className="hover:text-white transition-colors duration-200">Privacy Policy</button></li>
              <li><button className="hover:text-white transition-colors duration-200">Terms of Service</button></li>
              <li><button className="hover:text-white transition-colors duration-200">Disclaimer</button></li>
              <li><button className="hover:text-white transition-colors duration-200">Cookie Policy</button></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-dark-700 mt-8 pt-6">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            <div className="flex items-center space-x-2 text-sm text-gray-400">
              <span>© {currentYear} CryptoAdvisor AI. Made with</span>
              <Heart className="w-4 h-4 text-red-500" />
              <span>for crypto enthusiasts.</span>
            </div>
            <div className="text-sm text-gray-400">
              Last updated: {new Date().toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;