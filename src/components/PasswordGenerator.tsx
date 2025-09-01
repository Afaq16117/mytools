import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Copy, RefreshCw, Shield, Eye, EyeOff, Check } from 'lucide-react';
import { cn } from '../utils/cn';

export default function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [excludeSimilar, setExcludeSimilar] = useState(false);
  const [count, setCount] = useState(1);
  const [passwords, setPasswords] = useState<string[]>([]);
  const [showPasswords, setShowPasswords] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const generatePassword = useCallback(async () => {
    setIsGenerating(true);
    
    await new Promise(resolve => setTimeout(resolve, 200));

    let lowercase = 'abcdefghijklmnopqrstuvwxyz';
    let uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let numbers = '0123456789';
    let symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    if (excludeSimilar) {
      lowercase = lowercase.replace(/[il1Lo0O]/g, '');
      uppercase = uppercase.replace(/[IL1LO0O]/g, '');
      numbers = numbers.replace(/[10O]/g, '');
      symbols = symbols.replace(/[|`]/g, '');
    }

    let charset = '';
    if (includeLowercase) charset += lowercase;
    if (includeUppercase) charset += uppercase;
    if (includeNumbers) charset += numbers;
    if (includeSymbols) charset += symbols;

    if (!charset) {
      setPasswords(['Please select at least one character type']);
      setIsGenerating(false);
      return;
    }

    const generated: string[] = [];
    for (let i = 0; i < count; i++) {
      let password = '';
      
      if (includeLowercase) password += lowercase.charAt(Math.floor(Math.random() * lowercase.length));
      if (includeUppercase) password += uppercase.charAt(Math.floor(Math.random() * uppercase.length));
      if (includeNumbers) password += numbers.charAt(Math.floor(Math.random() * numbers.length));
      if (includeSymbols) password += symbols.charAt(Math.floor(Math.random() * symbols.length));

      for (let j = password.length; j < length; j++) {
        password += charset.charAt(Math.floor(Math.random() * charset.length));
      }

      password = password.split('').sort(() => Math.random() - 0.5).join('');
      generated.push(password);
    }

    setPasswords(generated);
    setIsGenerating(false);
  }, [length, includeUppercase, includeLowercase, includeNumbers, includeSymbols, excludeSimilar, count]);

  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const getStrengthColor = (length: number, hasUpper: boolean, hasNumbers: boolean, hasSymbols: boolean) => {
    let score = 0;
    if (length >= 8) score++;
    if (length >= 12) score++;
    if (length >= 16) score++;
    if (hasUpper) score++;
    if (hasNumbers) score++;
    if (hasSymbols) score++;

    if (score <= 2) return 'text-red-600';
    if (score <= 4) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getStrengthText = (length: number, hasUpper: boolean, hasNumbers: boolean, hasSymbols: boolean) => {
    let score = 0;
    if (length >= 8) score++;
    if (length >= 12) score++;
    if (length >= 16) score++;
    if (hasUpper) score++;
    if (hasNumbers) score++;
    if (hasSymbols) score++;

    if (score <= 2) return 'Weak';
    if (score <= 4) return 'Medium';
    return 'Strong';
  };

  return (
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl border border-gray-200 shadow-sm"
      >
        {/* Header */}
        <div className="border-b border-gray-200 p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-navy-100 rounded-xl mb-4">
            <Shield className="w-8 h-8 text-navy-700" />
          </div>
          <h1 className="text-3xl font-serif font-semibold text-navy-900 mb-2">Password Generator</h1>
          <p className="text-gray-600">Create secure, customizable passwords for your accounts</p>
        </div>

        <div className="p-8">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Controls */}
            <div className="space-y-8">
              {/* Length Slider */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <label className="text-gray-900 font-medium">Password Length</label>
                  <span className="text-navy-700 font-semibold text-lg">{length}</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="128"
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="w-full h-2 slider"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <span>4</span>
                  <span>128</span>
                </div>
              </div>

              {/* Character Types */}
              <div>
                <h3 className="text-gray-900 font-medium mb-4">Character Types</h3>
                <div className="space-y-3">
                  {[
                    { key: 'lowercase', label: 'Lowercase letters (a-z)', state: includeLowercase, setter: setIncludeLowercase },
                    { key: 'uppercase', label: 'Uppercase letters (A-Z)', state: includeUppercase, setter: setIncludeUppercase },
                    { key: 'numbers', label: 'Numbers (0-9)', state: includeNumbers, setter: setIncludeNumbers },
                    { key: 'symbols', label: 'Symbols (!@#$%^&*)', state: includeSymbols, setter: setIncludeSymbols },
                  ].map((option) => (
                    <label key={option.key} className="flex items-center space-x-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={option.state}
                        onChange={() => option.setter(!option.state)}
                        className="checkbox-field"
                      />
                      <span className="text-gray-700 group-hover:text-gray-900 transition-colors">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Advanced Options */}
              <div>
                <h3 className="text-gray-900 font-medium mb-4">Advanced Options</h3>
                <label className="flex items-center space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={excludeSimilar}
                    onChange={() => setExcludeSimilar(!excludeSimilar)}
                    className="checkbox-field"
                  />
                  <span className="text-gray-700 group-hover:text-gray-900 transition-colors">
                    Exclude similar characters (i, l, 1, L, o, 0, O)
                  </span>
                </label>
              </div>

              {/* Count Slider */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <label className="text-gray-900 font-medium">Number of Passwords</label>
                  <span className="text-navy-700 font-semibold">{count}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full h-2 slider"
                />
              </div>

              {/* Generate Button */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={generatePassword}
                disabled={isGenerating}
                className="w-full btn-primary flex items-center justify-center space-x-2"
              >
                <RefreshCw className={cn("w-5 h-5", isGenerating && "animate-spin")} />
                <span>{isGenerating ? 'Generating...' : 'Generate Passwords'}</span>
              </motion.button>
            </div>

            {/* Results */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-gray-900 font-medium">Generated Passwords</h3>
                {passwords.length > 0 && (
                  <button
                    onClick={() => setShowPasswords(!showPasswords)}
                    className="flex items-center space-x-2 text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    <span className="text-sm">{showPasswords ? 'Hide' : 'Show'}</span>
                  </button>
                )}
              </div>

              {passwords.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {passwords.map((password, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-gray-50 border border-gray-200 rounded-lg p-4 group hover:border-gray-300 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-gray-600 text-sm font-medium">Password {index + 1}</span>
                        <div className="flex items-center space-x-3">
                          <span className={cn(
                            "text-xs font-medium px-2 py-1 rounded-full",
                            getStrengthColor(length, includeUppercase, includeNumbers, includeSymbols) === 'text-red-600' ? 'bg-red-100 text-red-700' :
                            getStrengthColor(length, includeUppercase, includeNumbers, includeSymbols) === 'text-yellow-600' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          )}>
                            {getStrengthText(length, includeUppercase, includeNumbers, includeSymbols)}
                          </span>
                          <button
                            onClick={() => copyToClipboard(password, index)}
                            className="p-2 rounded-lg hover:bg-gray-200 transition-colors opacity-0 group-hover:opacity-100"
                          >
                            {copiedIndex === index ? (
                              <Check className="w-4 h-4 text-green-600" />
                            ) : (
                              <Copy className="w-4 h-4 text-gray-500" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="font-mono text-gray-900 bg-white border border-gray-200 rounded-lg p-3 break-all text-sm">
                        {showPasswords ? password : '•'.repeat(password.length)}
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                  <Shield className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">Click "Generate Passwords" to create secure passwords</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}