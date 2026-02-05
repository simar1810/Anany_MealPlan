import { useEffect } from 'react';
import { getImageUrl } from '../utils/image';
import ReviewStatusBadge from './ReviewStatusBadge';
import { REVIEW_STATUS } from '../types';

/**
 * Modal component showing detailed meal information
 */
export default function MealDetailsModal({ meal, reviewStatus, onStatusChange, onClose, onNavigate }) {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  useEffect(() => {
    const handleArrowKeys = (e) => {
      if (e.key === 'ArrowLeft' && onNavigate) {
        onNavigate('prev');
      } else if (e.key === 'ArrowRight' && onNavigate) {
        onNavigate('next');
      }
    };
    document.addEventListener('keydown', handleArrowKeys);
    return () => document.removeEventListener('keydown', handleArrowKeys);
  }, [onNavigate]);

  if (!meal) return null;

  const imageUrl = getImageUrl(meal.image);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-start">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">{meal.dish_name}</h2>
            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              <span>Serving: {meal.serving_size || 'N/A'}</span>
              <span>Source: {meal.source || 'N/A'}</span>
              {meal.default_measure && <span>Default Measure: {meal.default_measure}</span>}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold ml-4"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Image Section */}
            <div>
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={meal.dish_name}
                  className="w-full rounded-lg shadow-md"
                  onError={(e) => {
                    e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="18" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EImage Not Available%3C/text%3E%3C/svg%3E';
                  }}
                />
              ) : (
                <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                  <span className="text-gray-500">No Image Available</span>
                </div>
              )}
            </div>

            {/* Nutrition Section */}
            <div>
              <h3 className="text-xl font-bold mb-4">Nutrition Information</h3>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Calories:</span>
                  <span className="font-bold text-lg">{meal.calories || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Protein:</span>
                  <span className="font-medium">{meal.protein || 0}g</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Carbohydrates:</span>
                  <span className="font-medium">{meal.carbohydrates || 0}g</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Fats:</span>
                  <span className="font-medium">{meal.fats || 0}g</span>
                </div>
              </div>

              {meal.measures && meal.measures.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Available Measures:</h4>
                  <div className="flex flex-wrap gap-2">
                    {meal.measures.map((measure, idx) => (
                      <span
                        key={idx}
                        className={`px-3 py-1 rounded-full text-sm ${
                          measure === meal.default_measure
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {measure}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Ingredients Section */}
          {meal.ingredients && meal.ingredients.length > 0 && (
            <div className="mt-6">
              <h3 className="text-xl font-bold mb-3">Ingredients</h3>
              <ul className="list-disc list-inside space-y-1 bg-gray-50 rounded-lg p-4">
                {meal.ingredients.map((ingredient, idx) => (
                  <li key={idx} className="text-gray-700">
                    {ingredient}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recipe Section */}
          {meal.recipe && meal.recipe.length > 0 && (
            <div className="mt-6">
              <h3 className="text-xl font-bold mb-3">Recipe Steps</h3>
              <ol className="list-decimal list-inside space-y-2 bg-gray-50 rounded-lg p-4">
                {meal.recipe.map((step, idx) => (
                  <li key={idx} className="text-gray-700">
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Review Status Section */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-xl font-bold mb-3">Review Status</h3>
            <ReviewStatusBadge
              status={reviewStatus}
              onStatusChange={onStatusChange}
              mealId={meal.id}
            />
          </div>
        </div>

        {/* Navigation Hints */}
        {onNavigate && (
          <div className="sticky bottom-0 bg-gray-100 border-t border-gray-200 p-4 flex justify-between items-center text-sm text-gray-600">
            <span>Press ← → arrow keys to navigate</span>
            <span>Press ESC to close</span>
          </div>
        )}
      </div>
    </div>
  );
}

