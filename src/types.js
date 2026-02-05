/**
 * Meal data structure matching the provided JSON schema
 */
export const MealSchema = {
  dish_name: String,
  source: String,
  serving_size: String,
  calories: Number,
  protein: Number,
  carbohydrates: Number,
  fats: Number,
  ingredients: Array,
  recipe: Array,
  image: {
    s3Key: String
  },
  measures: Array,
  default_measure: String
};

/**
 * Review status types
 */
export const REVIEW_STATUS = {
  VERIFIED: 'verified',
  IMAGE_INCORRECT: 'image_incorrect',
  NEEDS_REVIEW: 'needs_review',
  UNREVIEWED: 'unreviewed'
};

