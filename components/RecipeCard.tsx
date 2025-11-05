
import React, { useState, useEffect } from 'react';
import { Recipe, NutritionInfo, Ingredient } from '../types';

interface RecipeCardProps {
  recipe: Recipe;
  isImageLoading?: boolean;
}

const NutritionItem: React.FC<{ label: keyof NutritionInfo; value: string; color: string }> = ({ label, value, color }) => (
    <div className={`flex flex-col items-center justify-center p-3 rounded-lg ${color} transition-transform duration-300 hover:scale-105`}>
      <span className="text-sm font-medium uppercase tracking-wider opacity-90">{label}</span>
      <span className="text-xl font-bold">{value}</span>
    </div>
);

const InstructionStep: React.FC<{ step: string; index: number }> = ({ step, index }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <li className="border-b border-slate-200 dark:border-slate-700 last:border-b-0 py-2 group">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center text-left focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-md p-2 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors"
        aria-expanded={isOpen}
        aria-controls={`instruction-panel-${index}`}
      >
        <span className="font-semibold text-slate-700 dark:text-slate-200">Step {index + 1}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-5 w-5 transform transition-transform duration-300 text-slate-500 group-hover:text-emerald-500 ${isOpen ? 'rotate-180' : ''}`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
      {isOpen && (
        <div 
          id={`instruction-panel-${index}`}
          className="mt-2 ml-4 pl-4 border-l-2 border-emerald-500 text-slate-600 dark:text-slate-300 animate-fade-in"
          role="region"
        >
          <p>{step}</p>
        </div>
      )}
    </li>
  );
};

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, isImageLoading }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const key = `nutripulse-recipe-${recipe.recipeName.replace(/\s+/g, '-').toLowerCase()}`;
    if (localStorage.getItem(key)) {
      setIsSaved(true);
    } else {
      setIsSaved(false);
    }
  }, [recipe.recipeName]);

  const handleSaveRecipe = () => {
    try {
      const key = `nutripulse-recipe-${recipe.recipeName.replace(/\s+/g, '-').toLowerCase()}`;
      localStorage.setItem(key, JSON.stringify(recipe));
      setIsSaved(true);
    } catch (error) {
      console.error("Failed to save recipe to localStorage:", error);
      alert("Could not save the recipe. Your browser's storage might be full.");
    }
  };

  const ImagePlaceholder: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-slate-500 dark:text-slate-400">
      <svg className="animate-spin h-8 w-8" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <p className="mt-2 text-sm">Generating delicious visuals...</p>
    </div>
  );

  return (
    <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-lg shadow-lg w-full transition-all duration-300 hover:shadow-2xl dark:hover:shadow-emerald-900/20 hover:-translate-y-1">
      {(recipe.imageUrl || isImageLoading) && (
        <div className="mb-6 rounded-lg overflow-hidden aspect-video bg-slate-200 dark:bg-slate-700">
          {recipe.imageUrl ? (
            <img src={recipe.imageUrl} alt={recipe.recipeName} className="w-full h-full object-cover" />
          ) : (
            isImageLoading && <ImagePlaceholder />
          )}
        </div>
      )}

      <header className="border-b border-slate-200 dark:border-slate-700 pb-4 mb-6">
        <h3 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{recipe.recipeName}</h3>
        <p className="mt-2 text-slate-500 dark:text-slate-400 italic">{recipe.description}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <h4 className="text-xl font-semibold mb-3 text-emerald-700 dark:text-emerald-400">Ingredients</h4>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300">
            {recipe.ingredients.map((item, index) => (
              <li key={index} className="flex items-baseline">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 w-20 text-right mr-3 flex-shrink-0">
                  {item.quantity} {item.unit}
                </span>
                <span>{item.name}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="text-xl font-semibold mb-3 text-emerald-700 dark:text-emerald-400">Instructions</h4>
          <ol className="space-y-1 list-none p-0">
             {recipe.instructions.map((step, index) => (
              <InstructionStep key={index} step={step} index={index} />
            ))}
          </ol>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
         <h4 className="text-xl font-semibold mb-4 text-center text-emerald-700 dark:text-emerald-400">Estimated Nutrition</h4>
         <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-white">
            <NutritionItem label="calories" value={recipe.nutrition.calories} color="bg-blue-500" />
            <NutritionItem label="protein" value={recipe.nutrition.protein} color="bg-red-500" />
            <NutritionItem label="carbs" value={recipe.nutrition.carbs} color="bg-yellow-500" />
            <NutritionItem label="fat" value={recipe.nutrition.fat} color="bg-purple-500" />
         </div>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
        <h4 className="text-xl font-semibold mb-4 text-center text-emerald-700 dark:text-emerald-400">Rate this Recipe</h4>
        <div className="flex justify-center items-center space-x-1">
          {[...Array(5)].map((_, index) => {
            const starValue = index + 1;
            return (
              <button
                key={starValue}
                type="button"
                aria-label={`Rate ${starValue} star${starValue > 1 ? 's' : ''}`}
                onMouseEnter={() => setHoverRating(starValue)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(starValue)}
                className="p-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-yellow-400 rounded-full transition-transform transform hover:scale-110"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8 transition-colors duration-200"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  stroke="none"
                  color={
                    (hoverRating >= starValue || rating >= starValue)
                      ? 'rgb(252 211 77)' // yellow-400
                      : 'rgb(203 213 225)' // slate-300
                  }
                >
                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                </svg>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700 text-center">
        <button
          onClick={handleSaveRecipe}
          disabled={isSaved}
          className="bg-emerald-600 text-white font-bold py-2 px-6 rounded-md hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 dark:focus:ring-offset-slate-800 disabled:bg-slate-400 disabled:dark:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 flex items-center justify-center mx-auto"
        >
          {isSaved ? (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Saved!
            </>
          ) : (
            'Save Recipe'
          )}
        </button>
      </div>
    </div>
  );
};

export default RecipeCard;
