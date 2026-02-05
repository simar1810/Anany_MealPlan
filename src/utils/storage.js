import { STORAGE_KEYS } from '../config';
import { REVIEW_STATUS } from '../types';

/**
 * Get review status for all meals from localStorage
 */
export const getReviewStatuses = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.REVIEW_STATUS);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('Error reading review statuses:', error);
    return {};
  }
};

/**
 * Save review status for a meal
 */
export const saveReviewStatus = (mealId, status) => {
  try {
    const statuses = getReviewStatuses();
    statuses[mealId] = status;
    localStorage.setItem(STORAGE_KEYS.REVIEW_STATUS, JSON.stringify(statuses));
    return true;
  } catch (error) {
    console.error('Error saving review status:', error);
    return false;
  }
};

/**
 * Get review status for a specific meal
 */
export const getReviewStatus = (mealId) => {
  const statuses = getReviewStatuses();
  return statuses[mealId] || REVIEW_STATUS.UNREVIEWED;
};

/**
 * Export review results as JSON
 */
export const exportReviewResults = (meals, reviewStatuses) => {
  const results = meals.map((meal, index) => ({
    meal_id: meal.id || index,
    dish_name: meal.dish_name,
    review_status: reviewStatuses[meal.id || index] || REVIEW_STATUS.UNREVIEWED,
    reviewed_at: reviewStatuses[meal.id || index] ? new Date().toISOString() : null
  }));

  const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `meal_review_results_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Get review progress statistics
 */
export const getReviewProgress = (meals, reviewStatuses) => {
  const total = meals.length;
  const verified = Object.values(reviewStatuses).filter(s => s === REVIEW_STATUS.VERIFIED).length;
  const incorrect = Object.values(reviewStatuses).filter(s => s === REVIEW_STATUS.IMAGE_INCORRECT).length;
  const needsReview = Object.values(reviewStatuses).filter(s => s === REVIEW_STATUS.NEEDS_REVIEW).length;
  const unreviewed = total - verified - incorrect - needsReview;

  return {
    total,
    verified,
    incorrect,
    needsReview,
    unreviewed,
    progress: total > 0 ? ((verified + incorrect + needsReview) / total * 100).toFixed(1) : 0
  };
};

