// Image uploads inside the write-up editor (CKEditor): the person picks a size and quality in a
// small modal, then the image goes to the backend, which stores it on Cloudinary.
// Moved here unchanged from the old EditProjectPage so the new project editor keeps it.
import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { createRoot } from 'react-dom/client';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

const ImageEditorModal = ({ file, onConfirm, onCancel }) => {
  const [width, setWidth] = useState(800);
  const [quality, setQuality] = useState(1);
  const [previewURL, setPreviewURL] = useState('');
  const [originalDimensions, setOriginalDimensions] = useState({ width: 0, height: 0 });

  const imageContainerRef = useRef(null);
  const [isResizing, setIsResizing] = useState(false);
  const [initialMouseX, setInitialMouseX] = useState(0);
  const [initialWidth, setInitialWidth] = useState(0);

  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsResizing(true);
    setInitialMouseX(e.clientX);
    setInitialWidth(width); // Use actual width state, not container width
  };

  const handleMouseMove = useCallback(
    (e) => {
      if (!isResizing) return;
      const dx = e.clientX - initialMouseX;
      const sensitivity = 2; // Make dragging more sensitive
      const newWidth = Math.max(200, Math.min(initialWidth + (dx * sensitivity), 2000));
      setWidth(Math.round(newWidth));
    },
    [isResizing, initialMouseX, initialWidth]
  );

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
  }, []);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, handleMouseMove, handleMouseUp]);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setPreviewURL(objectUrl);

    // Create a temporary image to read its dimensions
    const img = new Image();
    img.src = objectUrl;
    img.onload = () => {
      setOriginalDimensions({ width: img.width, height: img.height });
      // Set the initial width to the image's actual width,
      // but keep it within our allowed 200-2000px range.
      const initialImageWidth = Math.max(200, Math.min(img.width, 2000));
      setWidth(initialImageWidth);
    };

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const handleApply = () => {
    // Check if no processing is needed (same dimensions and max quality)
    if (width === originalDimensions.width && quality === 1) {
      // Use original file without any processing
      onConfirm(file);
      return;
    }

    const img = new Image();
    img.src = previewURL;
    img.onload = () => {
      try {
        const aspectRatio = originalDimensions.width / originalDimensions.height;
        const targetHeight = Math.round(width / aspectRatio);
        
        // Validate dimensions
        if (targetHeight < 50 || targetHeight > 4000) {
          throw new Error('Invalid image dimensions after resize');
        }
        
        // Create high-DPI canvas for better quality
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          throw new Error('Could not get canvas context');
        }
        
        // Set canvas size
        canvas.width = width;
        canvas.height = targetHeight;
        
        // Enable high-quality rendering
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        // Clear canvas with white background for JPEG
        if (file.type === 'image/jpeg' || (file.type === 'image/png' && quality < 1)) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        // Draw image with high quality
        ctx.drawImage(img, 0, 0, width, targetHeight);
        
        // Determine output format and quality
        let outputType = file.type;
        let outputQuality = quality;
        
        // For PNG files, if quality is less than 1, convert to JPEG
        if (file.type === 'image/png' && quality < 1) {
          outputType = 'image/jpeg';
        }
        
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              console.error('Failed to create blob from canvas');
              throw new Error('Failed to process image');
            }
            
            const resizedFile = new File([blob], file.name, {
              type: outputType,
              lastModified: Date.now(),
            });
            onConfirm(resizedFile);
          },
          outputType,
          outputType === 'image/jpeg' ? outputQuality : undefined
        );
      } catch (error) {
        console.error('Error processing image:', error);
        onCancel();
      }
    };
    
    img.onerror = () => {
      console.error('Failed to load image for processing');
      onCancel();
    };
  };

  const getEstimatedSize = () => {
    if (!originalDimensions.width) return 'Calculating...';
    
    const aspectRatio = originalDimensions.width / originalDimensions.height;
    const targetHeight = Math.round(width / aspectRatio);
    const compressionRatio = quality;
    const pixelCount = width * targetHeight;
    
    // Rough estimation (actual size will vary based on image content)
    let estimatedBytes;
    if (file.type === 'image/jpeg' || (file.type === 'image/png' && quality < 1)) {
      // JPEG estimation: ~3 bytes per pixel at quality 1, scaled by quality
      estimatedBytes = pixelCount * 3 * compressionRatio;
    } else {
      // PNG estimation: ~4 bytes per pixel (varies greatly with content)
      estimatedBytes = pixelCount * 4;
    }
    
    if (estimatedBytes < 1024) return `~${Math.round(estimatedBytes)}B`;
    if (estimatedBytes < 1024 * 1024) return `~${Math.round(estimatedBytes / 1024)}KB`;
    return `~${(estimatedBytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 text-white shadow-2xl max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-semibold mb-4 text-blue-400">Resize & Compress Image</h3>
        
        {originalDimensions.width > 0 && (
          <div className="mb-4 text-sm text-slate-400">
            Original: {originalDimensions.width} × {originalDimensions.height}px
          </div>
        )}
        
        {previewURL && (
          <div className="relative mx-auto mb-4 bg-slate-800 p-2 rounded-lg overflow-hidden" style={{ maxWidth: '100%', width: 'fit-content' }}>
            <div 
              ref={imageContainerRef}
              className="relative"
              style={{ width: `${Math.min(width, 400)}px` }} // Preview max 400px for UI
            >
              <img 
                src={previewURL} 
                alt="Preview" 
                className="w-full object-contain block" 
                style={{ maxHeight: '300px' }}
              /> 
              <div
                onMouseDown={handleMouseDown}
                className="absolute -bottom-1 -right-1 h-6 w-6 cursor-se-resize rounded-full border-2 border-slate-900 bg-blue-500 hover:bg-blue-400 shadow-lg flex items-center justify-center"
                title="Drag to resize"
              >
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.59 5.58L20 12l-8-8-8 8z"/>
                </svg>
              </div>
            </div>
            <div className="text-xs text-slate-400 mt-1 text-center">
              Preview (actual: {width} × {originalDimensions.width > 0 ? Math.round(width / (originalDimensions.width / originalDimensions.height)) : '...'}px)
            </div>
          </div>
        )}
        
        <div className="my-4 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Width (px): <span className="font-bold text-blue-400">{width}</span>
              {originalDimensions.width > 0 && (
                <span className="text-xs text-slate-400 ml-2">
                  Height: {Math.round(width / (originalDimensions.width / originalDimensions.height))}px
                </span>
              )}
            </label>
            <input 
              type="range" 
              min="200" 
              max="2000" 
              step="25" 
              value={width} 
              onChange={(e) => setWidth(Number(e.target.value))} 
              className="h-2 w-full cursor-pointer rounded-lg bg-slate-600" 
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>200px</span>
              <span>Small</span>
              <span>Medium</span>
              <span>Large</span>
              <span>2000px</span>
            </div>
          </div>
          
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Quality: <span className="font-bold text-blue-400">{quality}</span>
              <span className="text-xs text-slate-400 ml-2">({getEstimatedSize()})</span>
            </label>
            <input 
              type="range" 
              step="0.05" 
              min="0.1" 
              max="1" 
              value={quality} 
              onChange={(e) => setQuality(Number(e.target.value))} 
              className="h-2 w-full cursor-pointer rounded-lg bg-slate-600" 
            />
            {file.type === 'image/png' && quality < 1 && (
              <p className="text-xs text-yellow-400 mt-1">
                PNG will be converted to JPEG for compression
              </p>
            )}
          </div>
        </div>
        
        <div className="mt-6 flex justify-end gap-3">
          <button 
            onClick={onCancel} 
            className="rounded-lg bg-slate-600 px-4 py-2 transition-colors hover:bg-slate-500"
          >
            Cancel
          </button>
          <button 
            onClick={handleApply} 
            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-blue-700"
          >
            {width === originalDimensions.width && quality === 1 ? 'Use Original' : 'Apply & Upload'}
          </button>
        </div>
      </div>
    </div>
  );
};

const processImageWithModal = (file) => {
  return new Promise((resolve, reject) => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    
    const cleanup = () => {
      try {
        root.unmount();
        if (document.body.contains(container)) {
          document.body.removeChild(container);
        }
      } catch (err) {
        console.warn('Cleanup error:', err);
      }
    };

    root.render(
      <ImageEditorModal
        file={file}
        onConfirm={(processedFile) => {
          cleanup();
          resolve(processedFile);
        }}
        onCancel={() => {
          cleanup();
          reject(new Error('Image processing cancelled by user.'));
        }}
      />
    );
  });
};

class MyUploadAdapter {
  constructor(loader) {
    this.loader = loader;
  }

  async upload() {
    try {
      const originalFile = await this.loader.file;
      
      // Validate file type
      if (!originalFile.type.startsWith('image/')) {
        throw new Error('Only image files are allowed');
      }
      
      // Validate file size (e.g., max 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (originalFile.size > maxSize) {
        throw new Error('File size too large. Maximum 10MB allowed.');
      }
      
      // Show resize modal and get processed file
      const processedFile = await processImageWithModal(originalFile);
      
      // Upload to backend
      const formData = new FormData();
      formData.append('image', processedFile);
      
      const response = await axios.post(`${API_BASE_URL}/api/projects/editor-upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000, // 30 seconds timeout
      });
      
      if (!response.data || !response.data.url) {
        throw new Error('Invalid response from server');
      }
      
      return {
        default: response.data.url
      };
      
    } catch (error) {
      console.error('Upload failed:', error);
      
      // Provide user-friendly error messages
      if (error.message.includes('cancelled')) {
        throw new Error('Upload cancelled');
      } else if (error.code === 'ECONNABORTED') {
        throw new Error('Upload timeout. Please try again.');
      } else if (error.response?.status === 413) {
        throw new Error('File too large for server');
      } else if (error.response?.status >= 500) {
        throw new Error('Server error. Please try again later.');
      }
      
      throw error;
    }
  }

  abort() {
    // Cleanup if needed
    console.log('Upload aborted');
  }
}

function MyCustomUploadAdapterPlugin(editor) {
  editor.plugins.get('FileRepository').createUploadAdapter = (loader) => new MyUploadAdapter(loader);
}


export const EditorUploadPlugin = MyCustomUploadAdapterPlugin;
