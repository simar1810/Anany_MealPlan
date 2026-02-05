import { useState } from 'react';
import { getImageUrl } from '../utils/image';
import { REVIEW_STATUS } from '../types';

/**
 * Beautiful image gallery optimized for image review
 * (simple responsive grid for up to 50 items per page)
 */
export default function ImageGallery({ meals, reviewStatuses, onStatusChange, onImageClick }) {

  const ImageCard = ({ meal, reviewStatus, onImageClick }) => {
    const imageUrl = getImageUrl(meal.image);
    const [imageError, setImageError] = useState(false);

    const handleImageLoad = () => {
      // no-op for now; could be used for analytics or lazy effects
    };

    const handleImageError = () => {
      setImageError(true);
    };

    const getStatusColor = () => {
      switch (reviewStatus) {
        case REVIEW_STATUS.VERIFIED:
          return 'ring-4 ring-pink-400';
        case REVIEW_STATUS.IMAGE_INCORRECT:
          return 'ring-4 ring-red-400';
        case REVIEW_STATUS.NEEDS_REVIEW:
          return 'ring-4 ring-yellow-400';
        default:
          return 'ring-2 ring-gray-200';
      }
    };

    const getStatusBadge = () => {
      switch (reviewStatus) {
        case REVIEW_STATUS.VERIFIED:
          return '💜';
        case REVIEW_STATUS.IMAGE_INCORRECT:
          return '❌';
        case REVIEW_STATUS.NEEDS_REVIEW:
          return '⚠️';
        default:
          return '';
      }
    };

    return (
      <div
        className={`group relative bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:scale-105 ${getStatusColor()}`}
        onClick={() => onImageClick(meal)}
      >
        {/* Image Container */}
        <div className="relative aspect-square bg-gradient-to-br from-gray-100 to-gray-200">
          {imageUrl && !imageError ? (
            <img
              src={imageUrl}
              alt={meal.dish_name}
              onLoad={handleImageLoad}
              onError={handleImageError}
              className="w-full h-full object-cover transition-opacity duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
              <span className="text-6xl mb-2">🖼️</span>
              <span className="text-xs text-gray-500">No Image</span>
            </div>
          )}

          {/* Status Badge */}
          {getStatusBadge() && (
            <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-full p-2 text-xl shadow-lg">
              {getStatusBadge()}
            </div>
          )}

          {/* Error Indicator */}
          {imageError && (
            <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full shadow-lg">
              Error
            </div>
          )}

          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
              <h3 className="font-bold text-lg mb-1 line-clamp-2">{meal.dish_name}</h3>
              {meal.calories > 0 && (
                <p className="text-sm opacity-90">{meal.calories} cal</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions on Hover */}
        <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStatusChange(meal.id, REVIEW_STATUS.VERIFIED);
            }}
            className="bg-pink-500 hover:bg-pink-600 text-white p-2 rounded-lg shadow-lg transition-colors"
            title="Mark as Verified (Heart for Anany)"
          >
            💜
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStatusChange(meal.id, REVIEW_STATUS.IMAGE_INCORRECT);
            }}
            className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg shadow-lg transition-colors"
            title="Mark Image as Incorrect"
          >
            ❌
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStatusChange(meal.id, REVIEW_STATUS.NEEDS_REVIEW);
            }}
            className="bg-yellow-500 hover:bg-yellow-600 text-white p-2 rounded-lg shadow-lg transition-colors"
            title="Mark as Needs Review"
          >
            ⚠️
          </button>
        </div>
      </div>
    );
  };

  if (meals.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">🍽️</div>
        <p className="text-xl text-gray-600 mb-2">No images to display</p>
        <p className="text-sm text-gray-500">Configure S3 URL to view images</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {meals.map((meal) => {
          const reviewStatus = reviewStatuses[meal.id] || REVIEW_STATUS.UNREVIEWED;
          return (
            <ImageCard
              key={meal.id}
              meal={meal}
              reviewStatus={reviewStatus}
              onImageClick={onImageClick}
            />
          );
        })}
      </div>
    </div>
  );
}

