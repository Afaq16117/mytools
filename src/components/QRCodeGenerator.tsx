import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Copy, QrCode, Wifi, MessageCircle, User, Globe, Check } from 'lucide-react';
import { cn } from '../utils/cn';

export default function QRCodeGenerator() {
  const [qrType, setQrType] = useState('text');
  const [text, setText] = useState('');
  const [wifi, setWifi] = useState({ ssid: '', password: '', security: 'WPA' });
  const [whatsapp, setWhatsapp] = useState({ phone: '', message: '' });
  const [contact, setContact] = useState({ name: '', phone: '', email: '', organization: '' });
  const [size, setSize] = useState(256);
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [errorLevel, setErrorLevel] = useState('M');
  const [copied, setCopied] = useState(false);

  const qrRef = useRef<HTMLCanvasElement>(null);

  const qrTypes = [
    { value: 'text', label: 'Text', icon: QrCode },
    { value: 'website', label: 'Website', icon: Globe },
    { value: 'wifi', label: 'WiFi', icon: Wifi },
    { value: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
    { value: 'contact', label: 'Contact', icon: User },
  ];

  const generateValue = () => {
    switch (qrType) {
      case 'website':
        return text.startsWith('http') ? text : `https://${text}`;
      case 'wifi':
        return `WIFI:S:${wifi.ssid};T:${wifi.security};P:${wifi.password};;`;
      case 'whatsapp':
        return `https://wa.me/${whatsapp.phone}${whatsapp.message ? `?text=${encodeURIComponent(whatsapp.message)}` : ''}`;
      case 'contact':
        return `BEGIN:VCARD\nVERSION:3.0\nFN:${contact.name}\nTEL:${contact.phone}\nEMAIL:${contact.email}\nORG:${contact.organization}\nEND:VCARD`;
      default:
        return text;
    }
  };

  const copyValue = async () => {
    try {
      await navigator.clipboard.writeText(generateValue());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const downloadQR = () => {
    if (qrRef.current) {
      const url = qrRef.current.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = `qrcode-${qrType}-${Date.now()}.png`;
      link.click();
    }
  };

  const renderInputs = () => {
    switch (qrType) {
      case 'text':
        return (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter your text here..."
            rows={4}
            className="w-full input-field resize-none"
          />
        );

      case 'website':
        return (
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter website URL (e.g., google.com)"
            className="w-full input-field"
          />
        );

      case 'wifi':
        return (
          <div className="space-y-4">
            <input
              type="text"
              value={wifi.ssid}
              onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })}
              placeholder="WiFi Network Name (SSID)"
              className="w-full input-field"
            />
            <input
              type="password"
              value={wifi.password}
              onChange={(e) => setWifi({ ...wifi, password: e.target.value })}
              placeholder="WiFi Password"
              className="w-full input-field"
            />
            <select
              value={wifi.security}
              onChange={(e) => setWifi({ ...wifi, security: e.target.value })}
              className="w-full select-field"
            >
              <option value="WPA">WPA/WPA2</option>
              <option value="WEP">WEP</option>
              <option value="nopass">No Password</option>
            </select>
          </div>
        );

      case 'whatsapp':
        return (
          <div className="space-y-4">
            <input
              type="text"
              value={whatsapp.phone}
              onChange={(e) => setWhatsapp({ ...whatsapp, phone: e.target.value })}
              placeholder="Phone Number (e.g., 1234567890)"
              className="w-full input-field"
            />
            <textarea
              value={whatsapp.message}
              onChange={(e) => setWhatsapp({ ...whatsapp, message: e.target.value })}
              placeholder="Pre-filled message (optional)"
              rows={3}
              className="w-full input-field resize-none"
            />
          </div>
        );

      case 'contact':
        return (
          <div className="space-y-4">
            <input
              type="text"
              value={contact.name}
              onChange={(e) => setContact({ ...contact, name: e.target.value })}
              placeholder="Full Name"
              className="w-full input-field"
            />
            <input
              type="text"
              value={contact.phone}
              onChange={(e) => setContact({ ...contact, phone: e.target.value })}
              placeholder="Phone Number"
              className="w-full input-field"
            />
            <input
              type="email"
              value={contact.email}
              onChange={(e) => setContact({ ...contact, email: e.target.value })}
              placeholder="Email Address"
              className="w-full input-field"
            />
            <input
              type="text"
              value={contact.organization}
              onChange={(e) => setContact({ ...contact, organization: e.target.value })}
              placeholder="Organization (optional)"
              className="w-full input-field"
            />
          </div>
        );

      default:
        return null;
    }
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
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-xl mb-4">
            <QrCode className="w-8 h-8 text-green-700" />
          </div>
          <h1 className="text-3xl font-serif font-semibold text-navy-900 mb-2">QR Code Generator</h1>
          <p className="text-gray-600">Create customizable QR codes for any purpose</p>
        </div>

        <div className="p-8">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Controls */}
            <div className="space-y-8">
              {/* QR Type Selector */}
              <div>
                <label className="text-gray-900 font-medium mb-4 block">QR Code Type</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {qrTypes.map((type) => {
                    const Icon = type.icon;
                    return (
                      <button
                        key={type.value}
                        onClick={() => setQrType(type.value)}
                        className={cn(
                          "flex items-center space-x-3 p-4 rounded-lg border transition-all duration-200 text-left",
                          qrType === type.value
                            ? "bg-navy-50 border-navy-200 text-navy-900"
                            : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300"
                        )}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="font-medium">{type.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Content Inputs */}
              <div>
                <label className="text-gray-900 font-medium mb-4 block">Content</label>
                {renderInputs()}
              </div>

              {/* Customization */}
              <div className="space-y-6">
                <h3 className="text-gray-900 font-medium">Customization</h3>
                
                {/* Size */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <label className="text-gray-700">Size</label>
                    <span className="text-navy-700 font-semibold">{size}px</span>
                  </div>
                  <input
                    type="range"
                    min="128"
                    max="512"
                    value={size}
                    onChange={(e) => setSize(Number(e.target.value))}
                    className="w-full h-2 slider"
                  />
                </div>

                {/* Colors */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-gray-700 text-sm mb-2 block">Foreground Color</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={fgColor}
                        onChange={(e) => setFgColor(e.target.value)}
                        className="w-12 h-10 rounded-lg border border-gray-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={fgColor}
                        onChange={(e) => setFgColor(e.target.value)}
                        className="flex-1 input-field text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-gray-700 text-sm mb-2 block">Background Color</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="w-12 h-10 rounded-lg border border-gray-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="flex-1 input-field text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Error Correction */}
                <div>
                  <label className="text-gray-700 text-sm mb-2 block">Error Correction Level</label>
                  <select
                    value={errorLevel}
                    onChange={(e) => setErrorLevel(e.target.value)}
                    className="w-full select-field"
                  >
                    <option value="L">Low (7%)</option>
                    <option value="M">Medium (15%)</option>
                    <option value="Q">Quartile (25%)</option>
                    <option value="H">High (30%)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Preview & Actions */}
            <div className="space-y-6">
              {/* QR Code Preview */}
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 text-center">
                <h3 className="text-gray-900 font-medium mb-4">Preview</h3>
                <div className="inline-block p-6 bg-white rounded-xl shadow-sm border border-gray-200">
                  <QRCodeCanvas
                    ref={qrRef}
                    value={generateValue() || 'https://example.com'}
                    size={size}
                    bgColor={bgColor}
                    fgColor={fgColor}
                    level={errorLevel as any}
                    includeMargin={true}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={downloadQR}
                  className="w-full btn-primary flex items-center justify-center space-x-2"
                >
                  <Download className="w-5 h-5" />
                  <span>Download QR Code</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={copyValue}
                  className="w-full btn-secondary flex items-center justify-center space-x-2"
                >
                  {copied ? <Check className="w-5 h-5 text-green-600" /> : <Copy className="w-5 h-5" />}
                  <span>{copied ? 'Copied!' : 'Copy Content'}</span>
                </motion.button>
              </div>

              {/* Info */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 className="text-gray-900 font-medium mb-3">QR Code Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Type:</span>
                    <span className="text-gray-900 font-medium">
                      {qrTypes.find(t => t.value === qrType)?.label}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Size:</span>
                    <span className="text-gray-900 font-medium">{size}×{size}px</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Error Correction:</span>
                    <span className="text-gray-900 font-medium">{errorLevel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Content Length:</span>
                    <span className="text-gray-900 font-medium">{generateValue().length} chars</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}