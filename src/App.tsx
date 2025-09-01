import { useState } from 'react';
import Sidebar from './components/Sidebar';
import PasswordGenerator from './components/PasswordGenerator';
import QRCodeGenerator from './components/QRCodeGenerator';
import ImageCompressor from './components/ImageCompressor';
import URLShortener from './components/URLShortener';
import ColorPalette from './components/ColorPalette';
import { Menu, Layers3 } from 'lucide-react';

export default function App() {
  const [activeTool, setActiveTool] = useState('password');
  const [isOpen, setIsOpen] = useState(false);

  const getToolTitle = () => {
    switch (activeTool) {
      case 'password': return 'Password Generator';
      case 'qr': return 'QR Code Generator';
      case 'compressor': return 'Image Compressor';
      case 'url': return 'URL Shortener';
      case 'colors': return 'Color Palette Generator';
      default: return 'Developer Tools Suite';
    }
  };

  const renderTool = () => {
    switch (activeTool) {
      case 'password':
        return <PasswordGenerator />;
      case 'qr':
        return <QRCodeGenerator />;
      case 'compressor':
        return <ImageCompressor />;
      case 'url':
        return <URLShortener />;
      case 'colors':
        return <ColorPalette />;
      default:
        return <p className="text-gray-600">Select a tool from the sidebar.</p>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              {/* Toggle Button */}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 lg:hidden"
              >
                <Menu className="w-5 h-5 text-gray-600" />
              </button>

              {/* Logo & Title */}
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-navy-900 rounded-lg flex items-center justify-center">
                  <Layers3 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-serif font-semibold text-navy-900">
                    Developer Tools
                  </h1>
                  <p className="text-sm text-gray-600 hidden sm:block">Professional Suite</p>
                </div>
              </div>
            </div>

            {/* Current Tool Title */}
            <div className="hidden md:block">
              <h2 className="text-lg font-serif text-gray-800">{getToolTitle()}</h2>
            </div>

            {/* Status */}
            <div className="flex items-center space-x-2 text-gray-500 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="hidden sm:inline">Ready</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <Sidebar
          activeTool={activeTool}
          setActiveTool={setActiveTool}
          isOpen={isOpen}
          setIsOpen={setIsOpen}
        />

        {/* Overlay for mobile */}
        {isOpen && (
          <div
            className="fixed inset-0 bg-black/20 z-40 lg:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-h-[calc(100vh-64px)]">
          <div className="max-w-7xl mx-auto p-6 lg:p-8">
            {renderTool()}
          </div>
        </main>
      </div>
    </div>
  );
}