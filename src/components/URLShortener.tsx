import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, Copy, ExternalLink, BarChart3, Calendar, Globe, Check } from 'lucide-react';
import { cn } from '../utils/cn';

interface ShortenedURL {
  id: string;
  originalUrl: string;
  shortUrl: string;
  clicks: number;
  createdAt: Date;
  customAlias?: string;
}

export default function URLShortener() {
  const [url, setUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [shortenedUrls, setShortenedUrls] = useState<ShortenedURL[]>([]);
  const [isShortening, setIsShortening] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const generateShortCode = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const isValidUrl = (string: string) => {
    try {
      new URL(string.startsWith('http') ? string : `https://${string}`);
      return true;
    } catch (_) {
      return false;
    }
  };

  const shortenUrl = async () => {
    if (!url.trim() || !isValidUrl(url)) return;

    setIsShortening(true);
    
    await new Promise(resolve => setTimeout(resolve, 300));

    const shortCode = customAlias || generateShortCode();
    const fullUrl = url.startsWith('http') ? url : `https://${url}`;
    
    const newShortenedUrl: ShortenedURL = {
      id: Date.now().toString(),
      originalUrl: fullUrl,
      shortUrl: `https://short.ly/${shortCode}`,
      clicks: Math.floor(Math.random() * 100),
      createdAt: new Date(),
      customAlias: customAlias || undefined,
    };

    setShortenedUrls([newShortenedUrl, ...shortenedUrls]);
    setUrl('');
    setCustomAlias('');
    setIsShortening(false);
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const deleteUrl = (id: string) => {
    setShortenedUrls(shortenedUrls.filter(item => item.id !== id));
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const getDomain = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl border border-gray-200 shadow-sm"
      >
        {/* Header */}
        <div className="border-b border-gray-200 p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-xl mb-4">
            <Link className="w-8 h-8 text-orange-700" />
          </div>
          <h1 className="text-3xl font-serif font-semibold text-navy-900 mb-2">URL Shortener</h1>
          <p className="text-gray-600">Create short, memorable links with detailed analytics</p>
        </div>

        <div className="p-8 space-y-8">
          {/* URL Input */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
            <div className="space-y-4">
              <div>
                <label className="text-gray-900 font-medium mb-3 block">Enter URL to shorten</label>
                <div className="flex space-x-3">
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com/very-long-url"
                    className="flex-1 input-field"
                    onKeyPress={(e) => e.key === 'Enter' && shortenUrl()}
                  />
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={shortenUrl}
                    disabled={!url.trim() || !isValidUrl(url) || isShortening}
                    className={cn(
                      "btn-primary px-6 flex items-center space-x-2",
                      (!url.trim() || !isValidUrl(url) || isShortening) && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <Link className={cn("w-5 h-5", isShortening && "animate-pulse")} />
                    <span>{isShortening ? 'Shortening...' : 'Shorten'}</span>
                  </motion.button>
                </div>
              </div>

              <div>
                <label className="text-gray-700 font-medium mb-2 block">Custom alias (optional)</label>
                <input
                  type="text"
                  value={customAlias}
                  onChange={(e) => setCustomAlias(e.target.value.replace(/[^a-zA-Z0-9-_]/g, ''))}
                  placeholder="my-custom-link"
                  className="w-full input-field"
                />
                <p className="text-gray-500 text-sm mt-1">
                  Leave empty for auto-generated short code
                </p>
              </div>
            </div>
          </div>

          {/* Shortened URLs List */}
          {shortenedUrls.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-serif font-semibold text-navy-900">Your Shortened URLs</h2>
                <div className="text-gray-600 text-sm">
                  {shortenedUrls.length} link{shortenedUrls.length !== 1 ? 's' : ''}
                </div>
              </div>

              <div className="space-y-3">
                {shortenedUrls.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gray-50 border border-gray-200 rounded-xl p-6 hover:border-gray-300 transition-colors group"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                          <Globe className="w-4 h-4 text-gray-500 flex-shrink-0" />
                          <p className="text-gray-600 text-sm truncate">
                            {getDomain(item.originalUrl)}
                          </p>
                          {item.customAlias && (
                            <span className="bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded-full">
                              Custom
                            </span>
                          )}
                        </div>
                        <p className="text-navy-900 font-semibold text-lg mb-1">{item.shortUrl}</p>
                        <p className="text-gray-600 text-sm truncate">{item.originalUrl}</p>
                      </div>
                      
                      <div className="flex items-center space-x-2 ml-4">
                        <button
                          onClick={() => copyToClipboard(item.shortUrl, item.id)}
                          className="p-2 rounded-lg hover:bg-gray-200 text-gray-600 hover:text-gray-800 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          {copiedId === item.id ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => window.open(item.originalUrl, '_blank')}
                          className="p-2 rounded-lg hover:bg-gray-200 text-gray-600 hover:text-gray-800 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1 text-gray-600">
                          <BarChart3 className="w-4 h-4" />
                          <span>{item.clicks} clicks</span>
                        </div>
                        <div className="flex items-center space-x-1 text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(item.createdAt)}</span>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => deleteUrl(item.id)}
                        className="text-red-500 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        Delete
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {shortenedUrls.length === 0 && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center">
              <Link className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Enter a URL above to create your first short link</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}