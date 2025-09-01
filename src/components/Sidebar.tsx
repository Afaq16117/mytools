import { motion } from 'framer-motion';
import { Key, QrCode, ImageIcon, Link, Palette, X, Layers3 } from 'lucide-react';
import { cn } from '../utils/cn';

type SidebarProps = {
  activeTool: string;
  setActiveTool: (tool: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

export default function Sidebar({
  activeTool,
  setActiveTool,
  isOpen,
  setIsOpen,
}: SidebarProps) {
  const tools = [
    {
      key: 'password',
      label: 'Password Generator',
      icon: Key,
      description: 'Generate secure passwords'
    },
    {
      key: 'qr',
      label: 'QR Code Generator',
      icon: QrCode,
      description: 'Create QR codes'
    },
    {
      key: 'compressor',
      label: 'Image Compressor',
      icon: ImageIcon,
      description: 'Optimize images'
    },
    {
      key: 'url',
      label: 'URL Shortener',
      icon: Link,
      description: 'Shorten URLs'
    },
    {
      key: 'colors',
      label: 'Color Palette',
      icon: Palette,
      description: 'Generate palettes'
    },
  ];

  const sidebarVariants = {
    open: { x: 0 },
    closed: { x: '-100%' },
  };

  return (
    <motion.aside
      initial={false}
      animate={isOpen ? 'open' : 'closed'}
      variants={sidebarVariants}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={cn(
        'fixed top-16 left-0 z-50 h-[calc(100vh-64px)] w-80 bg-white border-r border-gray-200 shadow-lg lg:relative lg:top-0 lg:h-[calc(100vh-64px)] lg:w-72',
        'lg:translate-x-0 lg:block',
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}
    >
      <div className="flex flex-col h-full">
        {/* Mobile Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 lg:hidden">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-navy-900 rounded-lg flex items-center justify-center">
              <Layers3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-serif font-semibold text-navy-900">Tools</h2>
              <p className="text-sm text-gray-600">Select a tool</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Desktop Header */}
        <div className="hidden lg:block p-6 border-b border-gray-200">
          <h2 className="text-lg font-serif font-semibold text-navy-900 mb-1">Tools</h2>
          <p className="text-sm text-gray-600">Choose your tool</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-6">
          <ul className="space-y-2">
            {tools.map((tool, index) => {
              const Icon = tool.icon;
              const isActive = activeTool === tool.key;

              return (
                <motion.li
                  key={tool.key}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <button
                    onClick={() => {
                      setActiveTool(tool.key);
                      setIsOpen(false);
                    }}
                    className={cn(
                      'w-full group relative rounded-lg p-4 transition-all duration-200 text-left',
                      'hover:bg-gray-50 hover:border-gray-300',
                      isActive
                        ? 'bg-navy-50 border border-navy-200 shadow-sm'
                        : 'border border-transparent'
                    )}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={cn(
                          'p-2 rounded-lg transition-colors',
                          isActive
                            ? 'bg-navy-100 text-navy-700'
                            : 'bg-gray-100 text-gray-600 group-hover:bg-gray-200'
                        )}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className={cn(
                          'font-medium',
                          isActive ? 'text-navy-900' : 'text-gray-900'
                        )}>
                          {tool.label}
                        </p>
                        <p className="text-xs text-gray-500">{tool.description}</p>
                      </div>
                    </div>

                    {/* Active indicator */}
                    {isActive && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 w-2 h-2 bg-navy-600 rounded-full" />
                    )}
                  </button>
                </motion.li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200">
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <p className="text-gray-600 text-sm font-medium mb-2">
              Professional Tools
            </p>
            <p className="text-xs text-gray-500">
              Built with modern web technologies
            </p>
          </div>
        </div>
      </div>
    </motion.aside>
  );
}