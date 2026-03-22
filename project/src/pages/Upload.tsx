import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload as UploadIcon, Image, X, CheckCircle, AlertCircle, Smile, Lock } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { Link } from 'react-router-dom';

interface EmotionResult {
  emotion: string;
  confidence: number;
  color: string;
}

export default function Upload() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, []);

  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analysisResults, setAnalysisResults] = useState<EmotionResult[]>([]);
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);

  // Demo emotion analysis function
  const generateDemoResults = (imageCount: number): EmotionResult[] => {
    return Array.from({ length: imageCount }, () => {
      const confidence = Math.floor(Math.random() * 25) + 75; // 75-100% for demo

      return {
        emotion: 'HAPPY',
        confidence,
        color: 'bg-yellow-500'
      };
    });
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFiles(droppedFiles);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      handleFiles(selectedFiles);
    }
  };

  const handleFiles = (newFiles: File[]) => {
    const imageFiles = newFiles.filter(file => file.type.startsWith('image/'));

    if (imageFiles.length !== newFiles.length) {
      showToast('Only image files are supported', 'warning');
    }

    setFiles(prev => [...prev, ...imageFiles]);

    imageFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviews(prev => [...prev, e.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
    setAnalysisResults(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = () => {
    if (files.length === 0) {
      showToast('Please select at least one image', 'warning');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setAnalysisResults([]);

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    setTimeout(() => {
      // Generate demo results for each uploaded image
      const results = generateDemoResults(files.length);
      setAnalysisResults(results);

      setUploading(false);
      showToast(`Successfully analyzed ${files.length} image${files.length > 1 ? 's' : ''} with AI emotion detection!`, 'success');

      // Keep files and previews for result display
      setUploadProgress(0);
    }, 2500);
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
      {isLoggedIn ? (
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-3">
              Upload Images for Analysis
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Upload facial images to detect and analyze emotions with AI
            </p>
          </div>

          <div
            className={`relative border-2 border-dashed rounded-2xl transition-all ${
              dragActive
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleChange}
              className="hidden"
            />

            <div className="p-12 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-6">
                <UploadIcon className="w-10 h-10 text-white" />
              </div>

              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Drop your images here, or browse
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Supports: JPG, PNG, GIF (Max 10MB per file)
              </p>

              <button
                onClick={onButtonClick}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
              >
                Browse Files
              </button>
            </div>
          </div>

          {files.length > 0 ? (
            <div className="mt-8">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Selected Images ({files.length})
              </h3>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
                {previews.map((preview, index) => (
                  <div
                    key={index}
                    className="relative group"
                  >
                    <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 relative">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-full object-cover"
                      />

                      {/* Emotion Analysis Overlay */}
                      {analysisResults[index] ? (
                        <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-lg border-2 border-blue-500 max-w-[90%]">
                            <div className="flex items-center gap-2 mb-2">
                              <div className={`w-4 h-4 rounded-full ${analysisResults[index].color}`}></div>
                              <p className="font-bold text-lg text-gray-900 dark:text-white">
                                {analysisResults[index].emotion}
                              </p>
                              <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                                🎭 Demo
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                                <div
                                  className={`h-3 rounded-full ${analysisResults[index].color}`}
                                  style={{ width: `${analysisResults[index].confidence}%` }}
                                ></div>
                              </div>
                              <span className="font-semibold text-lg text-gray-900 dark:text-white">
                                {analysisResults[index].confidence}%
                              </span>
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <button
                      onClick={() => removeFile(index)}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 z-10"
                    >
                      <X className="w-4 h-4" />
                    </button>

                    <div className="absolute bottom-2 left-2 right-2 bg-black/60 backdrop-blur-sm rounded px-2 py-1">
                      <p className="text-xs text-white truncate">{files[index].name}</p>
                    </div>
                  </div>
                ))}
              </div>

              {uploading ? (
                <div className="mb-6">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Analyzing images...
                      </span>
                      <span className="text-sm font-bold text-blue-600">{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all"
                        style={{ width: uploadProgress + '%' }}
                      ></div>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="flex gap-4">
                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="flex-1 py-3 px-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? (
                    <span className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Analyzing...
                    </span>
                  ) : (
                    'Analyze Emotions'
                  )}
                </button>

                <button
                  onClick={() => {
                    setFiles([]);
                    setPreviews([]);
                    setAnalysisResults([]);
                  }}
                  disabled={uploading}
                  className="px-6 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold rounded-lg border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Clear All
                </button>
              </div>
            </div>
          ) : null}

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white">High Accuracy</h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                99.8% accuracy in detecting 7 core emotions
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Image className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Multiple Faces</h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Detect and analyze multiple faces in a single image
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <AlertCircle className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Privacy Protected</h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Images are processed securely and never stored
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <Lock className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Login Required
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Please login or signup to upload and analyze images
            </p>
            <Link
              to="/login"
              className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:shadow-lg transition-all"
            >
              Go to Login
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
