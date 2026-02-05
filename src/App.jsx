import { useState, useMemo, useCallback, useEffect } from 'react';
import ImageGallery from './components/ImageGallery';
import ImageViewer from './components/ImageViewer';
import FileLoader from './components/FileLoader';
import { getReviewStatuses, saveReviewStatus, getReviewProgress, exportReviewResults } from './utils/storage';
import { REVIEW_STATUS } from './types';

const PAGE_SIZE = 50;

function App() {
  const [meals, setMeals] = useState([]);
  const [reviewStatuses, setReviewStatuses] = useState(getReviewStatuses());
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [selectedMealIndex, setSelectedMealIndex] = useState(-1);
  const [showLoveMessage, setShowLoveMessage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [s3BaseUrl, setS3BaseUrl] = useState(() => {
    return localStorage.getItem('meal_s3_base_url') || '';
  });
  
  // Filter and search state
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // grid or masonry
  const [currentPage, setCurrentPage] = useState(1);

  // Auto-load JSON file on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        // Try loading from public folder first
        let response = await fetch('/wellnessz_backendstage.dishes.json');
        if (!response.ok) {
          // Try root folder
          response = await fetch('./wellnessz_backendstage.dishes.json');
        }
        if (!response.ok) {
          throw new Error('Could not load JSON file automatically.');
        }
        const data = await response.json();
        processMeals(data);
      } catch (error) {
        console.error('Error loading data:', error);
        setLoading(false);
        setLoadError('Could not auto-load JSON file. Please use the file loader below.');
      }
    };

    const processMeals = (data) => {
      // Filter meals that have images
      const mealsWithImages = data
        .filter(meal => meal.image?.s3Key)
        .map((meal, index) => ({
          ...meal,
          id: meal._id?.$oid || `${meal.dish_name}_${meal.source}_${index}`.replace(/[^a-zA-Z0-9_]/g, '_'),
          // Normalize numeric fields
          calories: typeof meal.calories === 'string' ? parseFloat(meal.calories) || 0 : meal.calories || 0,
          protein: typeof meal.protein === 'string' ? parseFloat(meal.protein) || 0 : meal.protein || 0,
          carbohydrates: typeof meal.carbohydrates === 'string' ? parseFloat(meal.carbohydrates) || 0 : meal.carbohydrates || 0,
          fats: typeof meal.fats === 'string' ? parseFloat(meal.fats) || 0 : meal.fats || 0,
        }));

      setMeals(mealsWithImages);
      const existingStatuses = getReviewStatuses();
      setReviewStatuses(existingStatuses);
      setLoading(false);
    };

    loadData();
  }, []);

  // Filter meals by search query
  const filteredMeals = useMemo(() => {
    if (!searchQuery) return meals;
    const query = searchQuery.toLowerCase();
    return meals.filter(meal =>
      meal.dish_name?.toLowerCase().includes(query)
    );
  }, [meals, searchQuery]);

  // Total pages and current page slice (only load 100 images at once)
  const totalPages = useMemo(() => {
    if (filteredMeals.length === 0) return 1;
    return Math.ceil(filteredMeals.length / PAGE_SIZE);
  }, [filteredMeals]);

  const currentPageMeals = useMemo(() => {
    if (filteredMeals.length === 0) return [];
    const safePage = Math.min(currentPage, totalPages);
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredMeals.slice(start, start + PAGE_SIZE);
  }, [filteredMeals, currentPage, totalPages]);

  // Handle data loading from FileLoader
  const handleDataLoaded = useCallback((loadedMeals) => {
    const mealsWithImages = loadedMeals
      .filter(meal => meal.image?.s3Key)
      .map((meal, index) => ({
        ...meal,
        id: meal._id?.$oid || meal.id || `${meal.dish_name}_${meal.source}_${index}`.replace(/[^a-zA-Z0-9_]/g, '_'),
        calories: typeof meal.calories === 'string' ? parseFloat(meal.calories) || 0 : meal.calories || 0,
        protein: typeof meal.protein === 'string' ? parseFloat(meal.protein) || 0 : meal.protein || 0,
        carbohydrates: typeof meal.carbohydrates === 'string' ? parseFloat(meal.carbohydrates) || 0 : meal.carbohydrates || 0,
        fats: typeof meal.fats === 'string' ? parseFloat(meal.fats) || 0 : meal.fats || 0,
      }));
    setMeals(mealsWithImages);
    const existingStatuses = getReviewStatuses();
    setReviewStatuses(existingStatuses);
    setLoadError(null);
  }, []);

  // Handle S3 URL change
  const handleS3UrlChange = useCallback((url) => {
    setS3BaseUrl(url);
    localStorage.setItem('meal_s3_base_url', url);
    // Force re-render of images
    setMeals(prev => [...prev]);
  }, []);

  // Handle review status change
  const handleStatusChange = useCallback((mealId, status) => {
    saveReviewStatus(mealId, status);
    setReviewStatuses(prev => ({
      ...prev,
      [mealId]: status
    }));
    if (status === REVIEW_STATUS.VERIFIED) {
      setShowLoveMessage(true);
      setTimeout(() => {
        setShowLoveMessage(false);
      }, 1500);
    }
  }, []);

  // Handle image click
  const handleImageClick = useCallback((meal) => {
    const index = currentPageMeals.findIndex(m => m.id === meal.id);
    if (index === -1) return;
    setSelectedMeal(currentPageMeals[index]);
    setSelectedMealIndex(index);
  }, [currentPageMeals]);

  // Handle modal close
  const handleCloseModal = useCallback(() => {
    setSelectedMeal(null);
    setSelectedMealIndex(-1);
  }, []);

  // Handle navigation in modal
  const handleNavigate = useCallback((direction) => {
    if (selectedMealIndex === -1 || currentPageMeals.length === 0) return;

    let newIndex;
    if (direction === 'next') {
      newIndex = (selectedMealIndex + 1) % currentPageMeals.length;
    } else {
      newIndex = selectedMealIndex - 1;
      if (newIndex < 0) newIndex = currentPageMeals.length - 1;
    }

    setSelectedMeal(currentPageMeals[newIndex]);
    setSelectedMealIndex(newIndex);
  }, [selectedMealIndex, currentPageMeals]);

  // Get review progress
  const reviewProgress = useMemo(() => {
    return getReviewProgress(meals, reviewStatuses);
  }, [meals, reviewStatuses]);

  // Handle export
  const handleExport = useCallback(() => {
    exportReviewResults(meals, reviewStatuses);
  }, [meals, reviewStatuses]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Loading your meals, Anany!</h2>
          <p className="text-gray-600">Preparing a beautiful gallery for you...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 relative">
      {/* Beautiful Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-lg sticky top-0 z-40 border-b border-purple-100">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full overflow-hidden ring-4 ring-purple-300 shadow-md bg-gradient-to-br from-purple-200 to-pink-200">
                <img
                  src="/ananyimage.png"
                  alt="Anany Mehra"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Made with ❤️ for Anany Mehra
                </h1>
                <p className="text-sm text-gray-600 mt-1">A dedicated space for thoughtful, high-quality image review.</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-purple-600">{filteredMeals.length.toLocaleString()}</div>
                <div className="text-xs text-gray-500">Images 💜</div>
                <div className="text-[11px] text-gray-400">
                  Page {Math.min(currentPage, totalPages)} of {totalPages} &middot; Showing{' '}
                  {currentPageMeals.length} per page
                </div>
              </div>
              {reviewProgress.total > 0 && (
                <div className="text-right">
                  <div className="text-2xl font-bold text-pink-600">{reviewProgress.progress}%</div>
                  <div className="text-xs text-gray-500">Reviewed 💜</div>
                </div>
              )}
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl"
              >
                Export Results
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* File Loader (if auto-load failed) */}
      {loadError && (
        <div className="container mx-auto px-6 py-4">
          <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-yellow-800 mb-2">⚠️ Manual Load Required</h3>
            <p className="text-sm text-yellow-700 mb-4">{loadError}</p>
            <FileLoader
              onDataLoaded={handleDataLoaded}
              onS3UrlChange={handleS3UrlChange}
            />
          </div>
        </div>
      )}

      {/* S3 URL Configuration */}
      {meals.length > 0 && !s3BaseUrl && (
        <div className="container mx-auto px-6 py-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-purple-200">
            <h3 className="text-xl font-bold text-gray-800 mb-2">🔧 Configure S3 Base URL</h3>
            <p className="text-sm text-gray-600 mb-4">Enter your S3 bucket base URL to view images</p>
            <input
              type="text"
              value={s3BaseUrl}
              onChange={(e) => handleS3UrlChange(e.target.value)}
              placeholder="https://your-bucket.s3.amazonaws.com"
              className="w-full px-4 py-3 border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
        </div>
      )}

      {/* Search Bar + View Mode + Pagination */}
      {meals.length > 0 && (
        <div className="container mx-auto px-6 py-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border border-purple-200">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="🔍 Search by dish name..."
                  className="w-full px-4 py-3 border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div className="flex flex-wrap gap-2 md:justify-end">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    viewMode === 'grid'
                      ? 'bg-purple-600 text-white shadow-lg'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Grid
                </button>
                <button
                  onClick={() => setViewMode('masonry')}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    viewMode === 'masonry'
                      ? 'bg-purple-600 text-white shadow-lg'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Masonry
                </button>
                {/* Pagination controls */}
                <div className="flex items-center gap-2 ml-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage <= 1}
                    className={`px-3 py-2 rounded-lg text-sm border ${
                      currentPage <= 1
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    ← Prev
                  </button>
                  <span className="text-xs text-gray-600">
                    Page {Math.min(currentPage, totalPages)} / {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage >= totalPages}
                    className={`px-3 py-2 rounded-lg text-sm border ${
                      currentPage >= totalPages
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Next →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Progress Bar */}
      {reviewProgress.total > 0 && (
        <div className="container mx-auto px-6 py-2">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border border-purple-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Review Progress 💜</span>
              <span className="text-sm font-bold text-purple-600">{reviewProgress.progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-600 to-pink-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${reviewProgress.progress}%` }}
              ></div>
            </div>
            <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-600">
              <span>✅ Verified: {reviewProgress.verified}</span>
              <span>❌ Incorrect: {reviewProgress.incorrect}</span>
              <span>⚠️ Needs Review: {reviewProgress.needsReview}</span>
              <span>⏳ Unreviewed: {reviewProgress.unreviewed}</span>
            </div>
          </div>
        </div>
      )}

      {/* About Anany */}
      <div className="container mx-auto px-6 py-6">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 md:p-8 border border-purple-200 flex flex-col md:flex-row items-center gap-6">
          <div className="w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden ring-4 ring-pink-300 shadow-lg bg-gradient-to-br from-purple-200 to-pink-200">
            <img
              src="/ananyimage.png"
              alt="Anany Mehra"
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              About Anany Mehra 💜
            </h2>
            <p className="text-sm md:text-base text-gray-700 mb-3">
              This gallery was crafted specifically for Anany Mehra – someone who cares deeply about quality,
              detail, and the experience behind every plate of food. Every interaction here is tuned to help him
              move fast without ever compromising on judgment.
            </p>
            <p className="text-sm md:text-base text-gray-600">
              From thousands of AI-generated images to subtle differences in presentation, this space trusts Anany&apos;s
              eye to decide what feels true, appetizing, and on-brand. It&apos;s not just a review tool – it&apos;s a quiet,
              focused workspace built around how he thinks and works.
            </p>
          </div>
        </div>
      </div>

      {/* Image Gallery (paginated - only 100 at a time) */}
      {meals.length > 0 && (
        <div className="container mx-auto px-6 py-6">
          <ImageGallery
            meals={currentPageMeals}
            reviewStatuses={reviewStatuses}
            onStatusChange={handleStatusChange}
            onImageClick={handleImageClick}
            viewMode={viewMode}
            s3BaseUrl={s3BaseUrl}
          />
        </div>
      )}

      {/* Image Viewer Modal */}
      {selectedMeal && (
        <ImageViewer
          key={selectedMeal.id}
          meal={selectedMeal}
          reviewStatus={reviewStatuses[selectedMeal.id] || REVIEW_STATUS.UNREVIEWED}
          onStatusChange={handleStatusChange}
          onClose={handleCloseModal}
          onNavigate={handleNavigate}
          currentIndex={selectedMealIndex}
          totalCount={currentPageMeals.length}
        />
      )}

      {/* Love message toast */}
      {showLoveMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <div className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-xl animate-fadeIn">
            We love you, Anany 💜
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
