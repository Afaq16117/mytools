import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Copy, RefreshCw, Download, Eye, Check } from 'lucide-react';
import { cn } from '../utils/cn';

interface Color {
  hex: string;
  rgb: string;
  hsl: string;
  name: string;
}

interface ColorPalette {
  id: string;
  name: string;
  colors: Color[];
  createdAt: Date;
}

export default function ColorPalette() {
  const [currentPalette, setCurrentPalette] = useState<Color[]>([]);
  const [savedPalettes, setSavedPalettes] = useState<ColorPalette[]>([]);
  const [paletteType, setPaletteType] = useState('random');
  const [baseColor, setBaseColor] = useState('#3B82F6');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedColor, setCopiedColor] = useState<string | null>(null);

  const colorNames = [
    'Crimson', 'Coral', 'Amber', 'Emerald', 'Teal', 'Azure', 'Indigo', 'Violet',
    'Rose', 'Peach', 'Mint', 'Sage', 'Lavender', 'Periwinkle', 'Mauve', 'Burgundy'
  ];

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return 'rgb(0, 0, 0)';
    const r = parseInt(result[1], 16);
    const g = parseInt(result[2], 16);
    const b = parseInt(result[3], 16);
    return `rgb(${r}, ${g}, ${b})`;
  };

  const hexToHsl = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return 'hsl(0, 0%, 0%)';
    
    let r = parseInt(result[1], 16) / 255;
    let g = parseInt(result[2], 16) / 255;
    let b = parseInt(result[3], 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }

    return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  };

  const generateRandomColor = () => {
    return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
  };

  const generateComplementaryColors = (baseHex: string) => {
    const hsl = hexToHsl(baseHex);
    const hue = parseInt(hsl.match(/\d+/)?.[0] || '0');
    
    const colors = [];
    for (let i = 0; i < 5; i++) {
      const newHue = (hue + (i * 72)) % 360;
      const saturation = 70 + Math.random() * 30;
      const lightness = 40 + Math.random() * 40;
      
      const h = newHue / 360;
      const s = saturation / 100;
      const l = lightness / 100;
      
      const c = (1 - Math.abs(2 * l - 1)) * s;
      const x = c * (1 - Math.abs((h * 6) % 2 - 1));
      const m = l - c / 2;
      
      let r = 0, g = 0, b = 0;
      if (0 <= h * 6 && h * 6 < 1) { r = c; g = x; b = 0; }
      else if (1 <= h * 6 && h * 6 < 2) { r = x; g = c; b = 0; }
      else if (2 <= h * 6 && h * 6 < 3) { r = 0; g = c; b = x; }
      else if (3 <= h * 6 && h * 6 < 4) { r = 0; g = x; b = c; }
      else if (4 <= h * 6 && h * 6 < 5) { r = x; g = 0; b = c; }
      else if (5 <= h * 6 && h * 6 < 6) { r = c; g = 0; b = x; }
      
      r = Math.round((r + m) * 255);
      g = Math.round((g + m) * 255);
      b = Math.round((b + m) * 255);
      
      colors.push('#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1));
    }
    
    return colors;
  };

  const generatePalette = useCallback(async () => {
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 200));

    let hexColors: string[] = [];
    
    switch (paletteType) {
      case 'random':
        hexColors = Array.from({ length: 5 }, () => generateRandomColor());
        break;
      case 'complementary':
        hexColors = generateComplementaryColors(baseColor);
        break;
      case 'monochromatic':
        hexColors = generateComplementaryColors(baseColor).slice(0, 3);
        hexColors.push(...Array.from({ length: 2 }, () => generateRandomColor()));
        break;
    }

    const colors: Color[] = hexColors.map((hex, index) => ({
      hex,
      rgb: hexToRgb(hex),
      hsl: hexToHsl(hex),
      name: colorNames[Math.floor(Math.random() * colorNames.length)] + ` ${index + 1}`,
    }));

    setCurrentPalette(colors);
    setIsGenerating(false);
  }, [paletteType, baseColor]);

  const savePalette = () => {
    if (currentPalette.length === 0) return;

    const newPalette: ColorPalette = {
      id: Date.now().toString(),
      name: `Palette ${savedPalettes.length + 1}`,
      colors: currentPalette,
      createdAt: new Date(),
    };

    setSavedPalettes([newPalette, ...savedPalettes]);
  };

  const copyColor = async (color: Color, format: 'hex' | 'rgb' | 'hsl') => {
    const value = format === 'hex' ? color.hex : format === 'rgb' ? color.rgb : color.hsl;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedColor(`${color.hex}-${format}`);
      setTimeout(() => setCopiedColor(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const exportPalette = (palette: Color[]) => {
    const css = palette.map((color, index) => 
      `--color-${index + 1}: ${color.hex};`
    ).join('\n');
    
    const blob = new Blob([`:root {\n${css}\n}`], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'color-palette.css';
    link.click();
    URL.revokeObjectURL(url);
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
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-xl mb-4">
            <Palette className="w-8 h-8 text-indigo-700" />
          </div>
          <h1 className="text-3xl font-serif font-semibold text-navy-900 mb-2">Color Palette Generator</h1>
          <p className="text-gray-600">Create beautiful color schemes for your design projects</p>
        </div>

        <div className="p-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Controls */}
            <div className="space-y-6">
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                <h3 className="text-gray-900 font-medium mb-4">Generator Settings</h3>
                
                <div className="space-y-4">
                  {/* Palette Type */}
                  <div>
                    <label className="text-gray-700 text-sm mb-2 block">Palette Type</label>
                    <select
                      value={paletteType}
                      onChange={(e) => setPaletteType(e.target.value)}
                      className="w-full select-field"
                    >
                      <option value="random">Random Colors</option>
                      <option value="complementary">Complementary</option>
                      <option value="monochromatic">Monochromatic</option>
                    </select>
                  </div>

                  {/* Base Color */}
                  {paletteType !== 'random' && (
                    <div>
                      <label className="text-gray-700 text-sm mb-2 block">Base Color</label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="color"
                          value={baseColor}
                          onChange={(e) => setBaseColor(e.target.value)}
                          className="w-12 h-10 rounded-lg border border-gray-300 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={baseColor}
                          onChange={(e) => setBaseColor(e.target.value)}
                          className="flex-1 input-field text-sm"
                        />
                      </div>
                    </div>
                  )}

                  {/* Generate Button */}
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={generatePalette}
                    disabled={isGenerating}
                    className="w-full btn-primary flex items-center justify-center space-x-2"
                  >
                    <RefreshCw className={cn("w-5 h-5", isGenerating && "animate-spin")} />
                    <span>{isGenerating ? 'Generating...' : 'Generate Palette'}</span>
                  </motion.button>

                  {/* Save Button */}
                  {currentPalette.length > 0 && (
                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={savePalette}
                      className="w-full btn-secondary flex items-center justify-center space-x-2"
                    >
                      <Download className="w-5 h-5" />
                      <span>Save Palette</span>
                    </motion.button>
                  )}
                </div>
              </div>
            </div>

            {/* Current Palette */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h3 className="text-gray-900 font-medium mb-4">Current Palette</h3>
                
                {currentPalette.length > 0 ? (
                  <div className="space-y-4">
                    {/* Color Preview */}
                    <div className="grid grid-cols-5 gap-2 h-32 rounded-xl overflow-hidden border border-gray-200">
                      {currentPalette.map((color, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          style={{ backgroundColor: color.hex }}
                          className="relative group cursor-pointer hover:scale-105 transition-transform"
                          onClick={() => copyColor(color, 'hex')}
                        >
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                            {copiedColor === `${color.hex}-hex` ? (
                              <Check className="w-5 h-5 text-white" />
                            ) : (
                              <Copy className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Color Details */}
                    <div className="space-y-3">
                      {currentPalette.map((color, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="bg-gray-50 border border-gray-200 rounded-xl p-4"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div
                                className="w-8 h-8 rounded-lg border border-gray-300"
                                style={{ backgroundColor: color.hex }}
                              />
                              <div>
                                <p className="text-gray-900 font-medium">{color.name}</p>
                                <div className="flex items-center space-x-4 text-sm text-gray-600">
                                  <button
                                    onClick={() => copyColor(color, 'hex')}
                                    className="hover:text-gray-900 transition-colors"
                                  >
                                    {color.hex}
                                  </button>
                                  <button
                                    onClick={() => copyColor(color, 'rgb')}
                                    className="hover:text-gray-900 transition-colors"
                                  >
                                    {color.rgb}
                                  </button>
                                  <button
                                    onClick={() => copyColor(color, 'hsl')}
                                    className="hover:text-gray-900 transition-colors"
                                  >
                                    {color.hsl}
                                  </button>
                                </div>
                              </div>
                            </div>
                            {copiedColor?.startsWith(color.hex) ? (
                              <Check className="w-4 h-4 text-green-600" />
                            ) : (
                              <Copy className="w-4 h-4 text-gray-400" />
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center">
                    <Palette className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">Generate a palette to get started</p>
                  </div>
                )}
              </div>

              {/* Saved Palettes */}
              {savedPalettes.length > 0 && (
                <div>
                  <h3 className="text-gray-900 font-medium mb-4">Saved Palettes ({savedPalettes.length})</h3>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {savedPalettes.map((palette, index) => (
                      <motion.div
                        key={palette.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-gray-50 border border-gray-200 rounded-xl p-4 group hover:border-gray-300 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className="text-gray-900 font-medium">{palette.name}</p>
                            <p className="text-gray-600 text-sm">
                              {new Intl.DateTimeFormat('en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              }).format(palette.createdAt)}
                            </p>
                          </div>
                          <button
                            onClick={() => setCurrentPalette(palette.colors)}
                            className="p-2 rounded-lg hover:bg-gray-200 text-gray-600 hover:text-gray-800 transition-colors opacity-0 group-hover:opacity-100"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="grid grid-cols-5 gap-1 h-8 rounded-lg overflow-hidden border border-gray-200">
                          {palette.colors.map((color, colorIndex) => (
                            <div
                              key={colorIndex}
                              style={{ backgroundColor: color.hex }}
                              className="cursor-pointer hover:scale-105 transition-transform"
                              onClick={() => copyColor(color, 'hex')}
                            />
                          ))}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}