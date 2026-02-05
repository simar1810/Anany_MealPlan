import { useState, useEffect } from 'react';

/**
 * Search, filter, and sort controls for meals
 */
export default function SearchAndFilterBar({
  onSearchChange,
  onFilterChange,
  onSortChange,
  sources,
  reviewProgress
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSource, setSelectedSource] = useState('');
  const [calorieRange, setCalorieRange] = useState({ min: '', max: '' });
  const [sortBy, setSortBy] = useState('alphabetical');

  useEffect(() => {
    onSearchChange(searchQuery);
  }, [searchQuery, onSearchChange]);

  useEffect(() => {
    onFilterChange({
      source: selectedSource,
      calories: calorieRange
    });
  }, [selectedSource, calorieRange, onFilterChange]);

  useEffect(() => {
    onSortChange(sortBy);
  }, [sortBy, onSortChange]);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6">
      {/* Review Progress */}
      {reviewProgress && (
        <div className="mb-4 pb-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Review Progress</span>
            <span className="text-sm font-bold text-blue-600">{reviewProgress.progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${reviewProgress.progress}%` }}
            ></div>
          </div>
          <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-600">
            <span>✅ Verified: {reviewProgress.verified}</span>
            <span>❌ Incorrect: {reviewProgress.incorrect}</span>
            <span>⚠️ Needs Review: {reviewProgress.needsReview}</span>
            <span>⏳ Unreviewed: {reviewProgress.unreviewed}</span>
            <span>Total: {reviewProgress.total}</span>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search by Dish Name
          </label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search meals..."
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Source Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Filter by Source
          </label>
          <select
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Sources</option>
            {sources.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </div>

        {/* Calorie Range */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Calories Range
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              value={calorieRange.min}
              onChange={(e) => setCalorieRange({ ...calorieRange, min: e.target.value })}
              placeholder="Min"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="number"
              value={calorieRange.max}
              onChange={(e) => setCalorieRange({ ...calorieRange, max: e.target.value })}
              placeholder="Max"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Sort */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sort By
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="alphabetical">Alphabetical</option>
            <option value="calories">Calories (Low to High)</option>
            <option value="calories-desc">Calories (High to Low)</option>
            <option value="search-count">Search Count</option>
          </select>
        </div>
      </div>

      {/* Clear Filters */}
      {(searchQuery || selectedSource || calorieRange.min || calorieRange.max) && (
        <div className="mt-4">
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedSource('');
              setCalorieRange({ min: '', max: '' });
            }}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}

