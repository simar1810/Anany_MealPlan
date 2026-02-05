import { useEffect, useState } from 'react';
import { getImageUrl } from '../utils/image';
import { REVIEW_STATUS } from '../types';

/**
 * Full-screen image viewer modal for detailed review
 */
export default function ImageViewer({ 
  meal, 
  reviewStatus, 
  onStatusChange, 
  onClose, 
  onNavigate,
  currentIndex,
  totalCount
}) {
  const imageUrl = getImageUrl(meal.image);
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    const handleArrowKeys = (e) => {
      if (e.key === 'ArrowLeft') {
        onNavigate('prev');
      } else if (e.key === 'ArrowRight') {
        onNavigate('next');
      }
    };
    document.addEventListener('keydown', handleEscape);
    document.addEventListener('keydown', handleArrowKeys);
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('keydown', handleArrowKeys);
    };
  }, [onClose, onNavigate]);

  const handleImageLoad = () => {
    setImageLoading(false);
  };

  const handleImageError = () => {
    setImageError(true);
    setImageLoading(false);
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case REVIEW_STATUS.VERIFIED:
        return { label: 'Verified', icon: '✅', color: 'bg-green-500 hover:bg-green-600' };
      case REVIEW_STATUS.IMAGE_INCORRECT:
        return { label: 'Image Incorrect', icon: '❌', color: 'bg-red-500 hover:bg-red-600' };
      case REVIEW_STATUS.NEEDS_REVIEW:
        return { label: 'Needs Review', icon: '⚠️', color: 'bg-yellow-500 hover:bg-yellow-600' };
      default:
        return { label: 'Unreviewed', icon: '⏳', color: 'bg-gray-500 hover:bg-gray-600' };
    }
  };

  const statusConfig = getStatusConfig(reviewStatus);

  return (
    <div 
      className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 flex justify-between items-start flex-shrink-0">
          <div className="flex-1">
            <h2 className="text-3xl font-bold mb-2">{meal.dish_name}</h2>
            <div className="flex flex-wrap gap-4 text-sm opacity-90">
              {meal.source && <span>Source: {meal.source}</span>}
              {meal.serving_size && <span>Serving: {meal.serving_size}</span>}
              {meal.calories > 0 && <span>Calories: {meal.calories}</span>}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 text-3xl font-bold ml-4 w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
          >
            ×
          </button>
        </div>

        {/* Image Container */}
        <div className="relative bg-gray-100 flex items-center justify-center flex-grow overflow-hidden">
          {imageLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-100 to-pink-100">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600"></div>
            </div>
          )}
          
          {imageUrl && !imageError ? (
            <img
              src={imageUrl}
              alt={meal.dish_name}
              onLoad={handleImageLoad}
              onError={handleImageError}
              className={`max-h-[60vh] w-auto object-contain transition-opacity duration-300 ${
                imageLoading ? 'opacity-0' : 'opacity-100'
              }`}
            />
          ) : (
            <div className="text-center p-12">
              <span className="text-8xl mb-4 block">🖼️</span>
              <p className="text-xl text-gray-600">No Image Available</p>
            </div>
          )}

          {/* Navigation Arrows */}
          {totalCount > 1 && (
            <>
              <button
                onClick={() => onNavigate('prev')}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-gray-800 p-4 rounded-full shadow-lg transition-all hover:scale-110"
              >
                ←
              </button>
              <button
                onClick={() => onNavigate('next')}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-gray-800 p-4 rounded-full shadow-lg transition-all hover:scale-110"
              >
                →
              </button>
            </>
          )}

          {/* Image Counter */}
          {totalCount > 1 && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/70 text-white px-4 py-2 rounded-full text-sm">
              {currentIndex + 1} / {totalCount}
            </div>
          )}
        </div>

        {/* Review Actions */}
        <div className="p-6 bg-gray-50 border-t border-gray-200 flex-shrink-0">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Review Status</h3>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{statusConfig.icon}</span>
                <span className="font-medium text-gray-700">{statusConfig.label}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onStatusChange(meal.id, REVIEW_STATUS.VERIFIED)}
                className={`px-6 py-3 rounded-lg text-white font-semibold transition-all shadow-lg hover:shadow-xl ${
                  reviewStatus === REVIEW_STATUS.VERIFIED 
                    ? 'bg-green-600 ring-4 ring-green-300' 
                    : 'bg-green-500 hover:bg-green-600'
                }`}
              >
                ✅ Verified
              </button>
              <button
                onClick={() => onStatusChange(meal.id, REVIEW_STATUS.IMAGE_INCORRECT)}
                className={`px-6 py-3 rounded-lg text-white font-semibold transition-all shadow-lg hover:shadow-xl ${
                  reviewStatus === REVIEW_STATUS.IMAGE_INCORRECT 
                    ? 'bg-red-600 ring-4 ring-red-300' 
                    : 'bg-red-500 hover:bg-red-600'
                }`}
              >
                ❌ Incorrect
              </button>
              <button
                onClick={() => onStatusChange(meal.id, REVIEW_STATUS.NEEDS_REVIEW)}
                className={`px-6 py-3 rounded-lg text-white font-semibold transition-all shadow-lg hover:shadow-xl ${
                  reviewStatus === REVIEW_STATUS.NEEDS_REVIEW 
                    ? 'bg-yellow-600 ring-4 ring-yellow-300' 
                    : 'bg-yellow-500 hover:bg-yellow-600'
                }`}
              >
                ⚠️ Review
              </button>
            </div>
          </div>

          {/* Quick Info */}
          {meal.ingredients && meal.ingredients.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-300">
              <h4 className="font-semibold text-gray-800 mb-2">Ingredients</h4>
              <div className="flex flex-wrap gap-2">
                {meal.ingredients.slice(0, 5).map((ingredient, idx) => (
                  <span key={idx} className="bg-white px-3 py-1 rounded-full text-sm text-gray-700 border border-gray-200">
                    {ingredient}
                  </span>
                ))}
                {meal.ingredients.length > 5 && (
                  <span className="bg-white px-3 py-1 rounded-full text-sm text-gray-500 border border-gray-200">
                    +{meal.ingredients.length - 5} more
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Keyboard Hints */}
          <div className="mt-4 pt-4 border-t border-gray-300 flex justify-between text-xs text-gray-500">
            <span>Press ← → to navigate</span>
            <span>Press ESC to close</span>
          </div>
        </div>
      </div>
    </div>
  );
}

