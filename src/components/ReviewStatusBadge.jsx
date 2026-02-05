import { REVIEW_STATUS } from '../types';

/**
 * Badge component showing review status with action buttons
 */
export default function ReviewStatusBadge({ status, onStatusChange, mealId }) {
  const statusConfig = {
    [REVIEW_STATUS.VERIFIED]: {
      label: 'Verified',
      icon: '✅',
      color: 'bg-green-100 text-green-800 border-green-300',
      buttonColor: 'bg-green-600 hover:bg-green-700'
    },
    [REVIEW_STATUS.IMAGE_INCORRECT]: {
      label: 'Image Incorrect',
      icon: '❌',
      color: 'bg-red-100 text-red-800 border-red-300',
      buttonColor: 'bg-red-600 hover:bg-red-700'
    },
    [REVIEW_STATUS.NEEDS_REVIEW]: {
      label: 'Needs Review',
      icon: '⚠️',
      color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      buttonColor: 'bg-yellow-600 hover:bg-yellow-700'
    },
    [REVIEW_STATUS.UNREVIEWED]: {
      label: 'Unreviewed',
      icon: '⏳',
      color: 'bg-gray-100 text-gray-800 border-gray-300',
      buttonColor: 'bg-gray-600 hover:bg-gray-700'
    }
  };

  const config = statusConfig[status] || statusConfig[REVIEW_STATUS.UNREVIEWED];

  return (
    <div className="flex flex-col gap-2">
      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-sm font-medium ${config.color}`}>
        <span>{config.icon}</span>
        <span>{config.label}</span>
      </div>
      
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onStatusChange(mealId, REVIEW_STATUS.VERIFIED)}
          className={`px-3 py-1 text-xs text-white rounded ${status === REVIEW_STATUS.VERIFIED ? config.buttonColor : 'bg-gray-400 hover:bg-gray-500'}`}
          title="Mark as Verified"
        >
          ✅
        </button>
        <button
          onClick={() => onStatusChange(mealId, REVIEW_STATUS.IMAGE_INCORRECT)}
          className={`px-3 py-1 text-xs text-white rounded ${status === REVIEW_STATUS.IMAGE_INCORRECT ? config.buttonColor : 'bg-gray-400 hover:bg-gray-500'}`}
          title="Mark Image as Incorrect"
        >
          ❌
        </button>
        <button
          onClick={() => onStatusChange(mealId, REVIEW_STATUS.NEEDS_REVIEW)}
          className={`px-3 py-1 text-xs text-white rounded ${status === REVIEW_STATUS.NEEDS_REVIEW ? config.buttonColor : 'bg-gray-400 hover:bg-gray-500'}`}
          title="Mark as Needs Review"
        >
          ⚠️
        </button>
        {status !== REVIEW_STATUS.UNREVIEWED && (
          <button
            onClick={() => onStatusChange(mealId, REVIEW_STATUS.UNREVIEWED)}
            className="px-3 py-1 text-xs bg-gray-400 hover:bg-gray-500 text-white rounded"
            title="Reset to Unreviewed"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

