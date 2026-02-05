import { useState, useEffect, useMemo } from 'react';
import { FixedSizeList as List } from 'react-window';
import MealCard from './MealCard';
import { REVIEW_STATUS } from '../types';

/**
 * Virtualized grid component for displaying meals efficiently
 * Uses CSS Grid with react-window for virtualization
 */
export default function MealGrid({ meals, reviewStatuses, onStatusChange, onCardClick }) {
  const [containerWidth, setContainerWidth] = useState(window.innerWidth - 40);
  const [columnCount, setColumnCount] = useState(4);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setContainerWidth(width - 40);
      
      // Calculate columns based on screen size
      if (width < 640) {
        setColumnCount(1);
      } else if (width < 1024) {
        setColumnCount(2);
      } else if (width < 1536) {
        setColumnCount(3);
      } else {
        setColumnCount(4);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Group meals into rows
  const rows = useMemo(() => {
    const result = [];
    for (let i = 0; i < meals.length; i += columnCount) {
      result.push(meals.slice(i, i + columnCount));
    }
    return result;
  }, [meals, columnCount]);

  const Row = ({ index, style }) => {
    const rowMeals = rows[index];
    
    return (
      <div style={style} className="flex gap-4 px-2">
        {rowMeals.map((meal) => {
          const reviewStatus = reviewStatuses[meal.id] || REVIEW_STATUS.UNREVIEWED;
          return (
            <div key={meal.id} className="flex-1 min-w-0">
              <MealCard
                meal={meal}
                reviewStatus={reviewStatus}
                onStatusChange={onStatusChange}
                onCardClick={onCardClick}
              />
            </div>
          );
        })}
        {/* Fill empty slots in last row */}
        {rowMeals.length < columnCount && 
          Array.from({ length: columnCount - rowMeals.length }).map((_, i) => (
            <div key={`empty-${i}`} className="flex-1" />
          ))
        }
      </div>
    );
  };

  if (meals.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="text-lg">No meals to display</p>
        <p className="text-sm mt-2">Load a JSON file to get started</p>
      </div>
    );
  }

  const itemHeight = 520; // Approximate height of a meal card

  return (
    <div className="w-full">
      <List
        height={Math.min(800, window.innerHeight - 300)}
        itemCount={rows.length}
        itemSize={itemHeight}
        width={containerWidth}
      >
        {Row}
      </List>
    </div>
  );
}

