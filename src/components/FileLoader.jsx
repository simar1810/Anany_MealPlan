import { useState } from 'react';
import { STORAGE_KEYS } from '../config';

/**
 * Component for loading JSON file and S3 base URL configuration
 */
export default function FileLoader({ onDataLoaded, onS3UrlChange }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [s3BaseUrl, setS3BaseUrl] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.S3_BASE_URL) || '';
  });

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      setError('Please select a JSON file');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      // Validate data structure
      if (!Array.isArray(data)) {
        throw new Error('JSON file must contain an array of meals');
      }

      // Add IDs to meals for tracking
      const mealsWithIds = data.map((meal, index) => ({
        ...meal,
        id: meal._id?.$oid || `${meal.dish_name}_${meal.source}_${index}`.replace(/[^a-zA-Z0-9_]/g, '_')
      }));

      onDataLoaded(mealsWithIds);
      setError(null);
    } catch (err) {
      setError(`Error loading file: ${err.message}`);
      console.error('File loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleS3UrlChange = (event) => {
    const url = event.target.value;
    setS3BaseUrl(url);
    localStorage.setItem(STORAGE_KEYS.S3_BASE_URL, url);
    onS3UrlChange(url);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6">
      <h2 className="text-2xl font-bold mb-4">Load Meal Data</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            S3 Base URL
          </label>
          <input
            type="text"
            value={s3BaseUrl}
            onChange={handleS3UrlChange}
            placeholder="https://your-bucket.s3.amazonaws.com"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="mt-1 text-sm text-gray-500">
            Base URL for S3 images. Images will be loaded as: baseUrl + image.s3Key
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Load JSON File
          </label>
          <div className="flex items-center gap-4">
            <label className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md cursor-pointer hover:bg-blue-700 transition-colors">
              {loading ? 'Loading...' : 'Choose File'}
              <input
                type="file"
                accept=".json"
                onChange={handleFileChange}
                disabled={loading}
                className="hidden"
              />
            </label>
            {loading && (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                <span className="text-sm text-gray-600">Parsing file...</span>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

