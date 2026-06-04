import { useState, useEffect } from 'react';
import { getSettings, saveSettings } from '../utils/settings';
import { getRateLimit } from '../utils/api';

const SettingsModal = ({ isOpen, onClose }) => {
  const [settings, setSettings] = useState(getSettings());
  const [saved, setSaved] = useState(false);
  const [rateLimit, setRateLimit] = useState(null);
  const [loadingRateLimit, setLoadingRateLimit] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSettings(getSettings());
      setSaved(false);
      fetchRateLimit();
    }
  }, [isOpen]);

  const fetchRateLimit = async () => {
    setLoadingRateLimit(true);
    try {
      const response = await getRateLimit();
      if (response.success) {
        setRateLimit(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch rate limit:', error);
    } finally {
      setLoadingRateLimit(false);
    }
  };

  const handleChange = (field, value) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
    setSaved(false);
  };

  const handleSave = () => {
    if (saveSettings(settings)) {
      setSaved(true);
      setTimeout(() => {
        onClose();
      }, 1000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-3 sm:p-4">
        <div
          className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-4 sm:p-6 max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Settings</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Form */}
          <div className="space-y-4">
            {/* GitHub Token */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                GitHub API Token
              </label>
              <input
                type="password"
                value={settings.githubToken}
                onChange={(e) => {
                  handleChange('githubToken', e.target.value);
                  // Refresh rate limit after token change
                  setTimeout(() => fetchRateLimit(), 500);
                }}
                placeholder="ghp_xxxxxxxxxxxx"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="mt-1 text-xs text-gray-500">
                Optional: Get more API requests. Create token at{' '}
                <a
                  href="https://github.com/settings/tokens"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  GitHub Settings
                </a>
              </p>
              
              {/* Rate Limit Display */}
              {rateLimit && (
                <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">API Rate Limit</span>
                    {!loadingRateLimit && (
                      <button
                        onClick={fetchRateLimit}
                        className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
                        title="Refresh"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </button>
                    )}
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="mb-2">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Remaining: {rateLimit.core.remaining.toLocaleString()}</span>
                      <span>Limit: {rateLimit.core.limit.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div
                        className={`h-2.5 rounded-full transition-all duration-300 ${
                          rateLimit.core.remaining / rateLimit.core.limit > 0.2
                            ? 'bg-green-500'
                            : rateLimit.core.remaining / rateLimit.core.limit > 0.1
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                        }`}
                        style={{
                          width: `${(rateLimit.core.remaining / rateLimit.core.limit) * 100}%`
                        }}
                      />
                    </div>
                  </div>
                  
                  {rateLimit.core.resetDate && (
                    <p className="text-xs text-gray-500">
                      Resets: {new Date(rateLimit.core.resetDate).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
              
              {loadingRateLimit && (
                <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin h-4 w-4 text-gray-600 mr-2" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="text-xs text-gray-600">Loading rate limit...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Default Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Default Search Location
              </label>
              <input
                type="text"
                value={settings.defaultLocation}
                onChange={(e) => handleChange('defaultLocation', e.target.value)}
                placeholder="e.g., San Francisco, Tokyo"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Default Language */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Default Programming Language
              </label>
              <input
                type="text"
                value={settings.defaultLanguage}
                onChange={(e) => handleChange('defaultLanguage', e.target.value)}
                placeholder="e.g., JavaScript, Python, Java"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Cache Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Use MongoDB Cache
                </label>
                <p className="text-xs text-gray-500 mt-1">
                  Enable caching to reduce API calls
                </p>
              </div>
              <button
                onClick={() => handleChange('useCache', !settings.useCache)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.useCache ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.useCache ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 sm:space-x-3">
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 sm:py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors touch-manipulation"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors touch-manipulation"
            >
              {saved ? '✓ Saved!' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;

