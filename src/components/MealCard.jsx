import { useState } from 'react';
import { getImageUrl } from '../utils/image';
import ReviewStatusBadge from './ReviewStatusBadge';
import { REVIEW_STATUS } from '../types';

/**
 * Card component displaying meal information
 */
export default function MealCard({ meal, reviewStatus, onStatusChange, onCardClick }) {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  
  const imageUrl = getImageUrl(meal.image);

  const handleImageLoad = () => {
    setImageLoading(false);
  };

  const handleImageError = () => {
    setImageError(true);
    setImageLoading(false);
  };

  const hasMissingImage = !meal.image || imageError;

  return (
    <div
      className={`bg-white rounded-lg shadow-md overflow-hidden cursor-pointer transition-transform hover:scale-105 ${
        hasMissingImage ? 'ring-2 ring-yellow-400' : ''
      }`}
      onClick={() => onCardClick(meal)}
    >
      {/* Image Section */}
      <div className="relative h-48 bg-gray-200">
        {imageLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        )}
        {imageUrl && !imageError ? (
          <img
            src={imageUrl}
            alt={meal.dish_name}
            onLoad={handleImageLoad}
            onError={handleImageError}
            className={`w-full h-full object-cover ${imageLoading ? 'opacity-0' : 'opacity-100'} transition-opacity`}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100">
            {hasMissingImage && (
              <div className="text-center p-4">
                <span className="text-4xl mb-2 block">🖼️</span>
                <span className="text-sm text-gray-500">No Image</span>
              </div>
            )}
          </div>
        )}
        {imageError && (
          <div className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
            Load Error
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-4">
        <h3 className="font-bold text-lg mb-2 text-gray-800 line-clamp-2">
          {meal.dish_name}
        </h3>

        {/* Quick Info */}
        <div className="space-y-2 mb-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Serving:</span>
            <span className="font-medium">{meal.serving_size || 'N/A'}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Calories:</span>
            <span className="font-bold text-blue-600">{meal.calories || 0}</span>
          </div>
          <div className="flex gap-4 text-xs text-gray-600">
            <span>P: {meal.protein || 0}g</span>
            <span>C: {meal.carbohydrates || 0}g</span>
            <span>F: {meal.fats || 0}g</span>
          </div>
          {meal.source && (
            <div className="text-xs text-gray-500">
              Source: {meal.source}
            </div>
          )}
          {meal.measures && meal.measures.length > 0 && (
            <div className="text-xs text-gray-500">
              Measures: {meal.measures.join(', ')}
            </div>
          )}
        </div>

        {/* Review Status */}
        <div className="mt-3 pt-3 border-t border-gray-200" onClick={(e) => e.stopPropagation()}>
          <ReviewStatusBadge
            status={reviewStatus}
            onStatusChange={onStatusChange}
            mealId={meal.id}
          />
        </div>
      </div>
    </div>
  );
}

