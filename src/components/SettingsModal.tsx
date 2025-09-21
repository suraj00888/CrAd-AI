import React, { useState } from 'react';
import { X, RefreshCw, Bell, Globe, Palette } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [notifications, setNotifications] = useState(true);
  const [theme, setTheme] = useState('dark');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div className="relative bg-dark-800 border border-dark-700 rounded-xl shadow-2xl w-full max-w-md mx-4">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Settings</h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white transition-colors duration-200"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Settings Content */}
          <div className="space-y-6">
            {/* Refresh Interval */}
            <div>
              <label className="flex items-center space-x-3 mb-3">
                <RefreshCw className="w-5 h-5 text-primary-400" />
                <span className="text-white font-medium">Auto Refresh Interval</span>
              </label>
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                className="w-full p-3 bg-dark-700 border border-dark-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value={10}>10 seconds</option>
                <option value={30}>30 seconds</option>
                <option value={60}>1 minute</option>
                <option value={300}>5 minutes</option>
              </select>
            </div>

            {/* Notifications */}
            <div>
              <label className="flex items-center space-x-3 mb-3">
                <Bell className="w-5 h-5 text-primary-400" />
                <span className="text-white font-medium">Notifications</span>
              </label>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setNotifications(!notifications)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                    notifications ? 'bg-primary-600' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                      notifications ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className="text-gray-300">
                  {notifications ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>

            {/* Theme */}
            <div>
              <label className="flex items-center space-x-3 mb-3">
                <Palette className="w-5 h-5 text-primary-400" />
                <span className="text-white font-medium">Theme</span>
              </label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="w-full p-3 bg-dark-700 border border-dark-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
                <option value="auto">Auto</option>
              </select>
            </div>

            {/* Data Source */}
            <div>
              <label className="flex items-center space-x-3 mb-3">
                <Globe className="w-5 h-5 text-primary-400" />
                <span className="text-white font-medium">Data Source</span>
              </label>
              <div className="p-3 bg-dark-700 border border-dark-600 rounded-lg">
                <div className="text-sm text-gray-300">
                  <div className="font-medium text-white mb-1">CoinGecko API</div>
                  <div>Real-time cryptocurrency data</div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-dark-700">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors duration-200"
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;