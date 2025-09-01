import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Download, Image as ImageIcon, Trash2, Settings } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { cn } from '../utils/cn';

interface CompressedImage {
  name: string;
  blob: Blob;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
}

export default function ImageCompressor() {
  const [files, setFiles] = useState<File[]>([]);
  const [compressed, setCompressed] = useState<CompressedImage[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [quality, setQuality] = useState(0.8);
  const [maxWidth, setMaxWidth] = useState(1920);
  const [maxHeight, setMaxHeight] = useState(1080);
  const [format, setFormat] = useState('jpeg');

  const handleFiles = useCallback((selectedFiles: FileList | null) => {
    if (selectedFiles) {
      const imageFiles = Array.from(selectedFiles).filter(file => 
        file.type.startsWith('image/')
      );
      setFiles(imageFiles);
      setCompressed([]);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const compressImage = async (file: File): Promise<CompressedImage> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;

        let { width, height } = img;
        const aspectRatio = width / height;

        if (width > maxWidth) {
          width = maxWidth;
          height = width / aspectRatio;
        }
        if (height > maxHeight) {
          height = maxHeight;
          width = height * aspectRatio;
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressionRatio = ((file.size - blob.size) / file.size) * 100;
              resolve({
                name: file.name.replace(/\.[^/.]+$/, '') + `-compressed.${format}`,
                blob,
                originalSize: file.size,
                compressedSize: blob.size,
                compressionRatio: Math.max(0, compressionRatio),
              });
            }
          },
          `image/${format}`,
          quality
        );
      };
      img.src = URL.createObjectURL(file);
    });
  };

  const compressImages = async () => {
    setIsCompressing(true);
    const results: CompressedImage[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const result = await compressImage(files[i]);
      results.push(result);
    }
    
    setCompressed(results);
    setIsCompressing(false);
  };

  const downloadAll = async () => {
    if (compressed.length === 1) {
      saveAs(compressed[0].blob, compressed[0].name);
      return;
    }

    const zip = new JSZip();
    compressed.forEach((img) => {
      zip.file(img.name, img.blob);
    });
    
    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, `compressed-images-${Date.now()}.zip`);
  };

  const downloadSingle = (img: CompressedImage) => {
    saveAs(img.blob, img.name);
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
    setCompressed([]);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-xl mb-4">
            <ImageIcon className="w-8 h-8 text-purple-700" />
          </div>
          <h1 className="text-3xl font-serif font-semibold text-navy-900 mb-2">Image Compressor</h1>
          <p className="text-gray-600">Optimize your images with advanced compression technology</p>
        </div>

        <div className="p-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Upload Area */}
            <div className="lg:col-span-2 space-y-6">
              {/* File Upload */}
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-gray-400 transition-colors cursor-pointer group"
              >
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleFiles(e.target.files)}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4 group-hover:text-gray-600 transition-colors" />
                  <p className="text-gray-900 font-medium mb-2">Drop images here or click to browse</p>
                  <p className="text-gray-600 text-sm">Supports JPG, PNG, WebP, and more</p>
                </label>
              </div>

              {/* File List */}
              <AnimatePresence>
                {files.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4"
                  >
                    <h3 className="text-gray-900 font-medium">Selected Images ({files.length})</h3>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {files.map((file, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-3"
                        >
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                              <ImageIcon className="w-5 h-5 text-purple-700" />
                            </div>
                            <div>
                              <p className="text-gray-900 text-sm font-medium truncate max-w-48">
                                {file.name}
                              </p>
                              <p className="text-gray-600 text-xs">{formatFileSize(file.size)}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => removeFile(index)}
                            className="p-2 rounded-lg hover:bg-red-50 text-red-500 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Compressed Results */}
              <AnimatePresence>
                {compressed.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-gray-900 font-medium">Compressed Images</h3>
                      <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={downloadAll}
                        className="btn-primary flex items-center space-x-2"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download All</span>
                      </motion.button>
                    </div>
                    
                    <div className="grid gap-4">
                      {compressed.map((img, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="bg-gray-50 border border-gray-200 rounded-lg p-4"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <img
                                src={URL.createObjectURL(img.blob)}
                                alt={img.name}
                                className="w-12 h-12 object-cover rounded-lg border border-gray-200"
                              />
                              <div>
                                <p className="text-gray-900 text-sm font-medium">{img.name}</p>
                                <p className="text-gray-600 text-xs">
                                  {formatFileSize(img.originalSize)} → {formatFileSize(img.compressedSize)}
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => downloadSingle(img)}
                              className="p-2 rounded-lg hover:bg-gray-200 text-gray-600 hover:text-gray-800 transition-colors"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                          
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Compression:</span>
                            <span className={cn(
                              "font-medium px-2 py-1 rounded-full text-xs",
                              img.compressionRatio > 50 ? "bg-green-100 text-green-700" :
                              img.compressionRatio > 25 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"
                            )}>
                              {img.compressionRatio.toFixed(1)}% saved
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Settings Panel */}
            <div className="space-y-6">
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                <div className="flex items-center space-x-2 mb-6">
                  <Settings className="w-5 h-5 text-gray-700" />
                  <h3 className="text-gray-900 font-medium">Compression Settings</h3>
                </div>

                <div className="space-y-6">
                  {/* Quality */}
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <label className="text-gray-700 text-sm">Quality</label>
                      <span className="text-navy-700 font-semibold">{Math.round(quality * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.1"
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="w-full h-2 slider"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Low</span>
                      <span>High</span>
                    </div>
                  </div>

                  {/* Max Width */}
                  <div>
                    <label className="text-gray-700 text-sm mb-2 block">Max Width (px)</label>
                    <input
                      type="number"
                      value={maxWidth}
                      onChange={(e) => setMaxWidth(Number(e.target.value))}
                      className="w-full input-field"
                    />
                  </div>

                  {/* Max Height */}
                  <div>
                    <label className="text-gray-700 text-sm mb-2 block">Max Height (px)</label>
                    <input
                      type="number"
                      value={maxHeight}
                      onChange={(e) => setMaxHeight(Number(e.target.value))}
                      className="w-full input-field"
                    />
                  </div>

                  {/* Format */}
                  <div>
                    <label className="text-gray-700 text-sm mb-2 block">Output Format</label>
                    <select
                      value={format}
                      onChange={(e) => setFormat(e.target.value)}
                      className="w-full select-field"
                    >
                      <option value="jpeg">JPEG</option>
                      <option value="png">PNG</option>
                      <option value="webp">WebP</option>
                    </select>
                  </div>

                  {/* Compress Button */}
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={compressImages}
                    disabled={files.length === 0 || isCompressing}
                    className={cn(
                      "w-full btn-primary flex items-center justify-center space-x-2",
                      (files.length === 0 || isCompressing) && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <ImageIcon className={cn("w-5 h-5", isCompressing && "animate-pulse")} />
                    <span>{isCompressing ? 'Compressing...' : 'Compress Images'}</span>
                  </motion.button>
                </div>
              </div>

              {/* Stats */}
              {compressed.length > 0 && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h4 className="text-gray-900 font-medium mb-3">Compression Statistics</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Images:</span>
                      <span className="text-gray-900 font-medium">{compressed.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Original Size:</span>
                      <span className="text-gray-900 font-medium">
                        {formatFileSize(compressed.reduce((acc, img) => acc + img.originalSize, 0))}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Compressed Size:</span>
                      <span className="text-gray-900 font-medium">
                        {formatFileSize(compressed.reduce((acc, img) => acc + img.compressedSize, 0))}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Saved:</span>
                      <span className="text-green-700 font-semibold">
                        {(compressed.reduce((acc, img) => acc + img.compressionRatio, 0) / compressed.length).toFixed(1)}%
                      </span>
                    </div>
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