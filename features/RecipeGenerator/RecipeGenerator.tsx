
import React, { useState, KeyboardEvent } from 'react';
import { getHealthyRecipe, generateRecipeImage } from '../../services/geminiService';
import { useUserProfile } from '../../hooks/useUserProfile';
import { Recipe } from '../../types';
import RecipeCard from '../../components/RecipeCard';
import Spinner from '../../components/Spinner';

const DIETARY_FILTERS = ['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free'];

const RecipeGenerator: React.FC = () => {
  const [preferences, setPreferences] = useState<string>('');
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isImageLoading, setIsImageLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<string[]>([]);

  const { profile, addMossMiles } = useUserProfile();

  const handleFilterToggle = (filter: string) => {
    setFilters(prevFilters =>
      prevFilters.includes(filter)
        ? prevFilters.filter(f => f !== filter)
        : [...prevFilters, filter]
    );
  };

  const handleGenerate = async () => {
    if (!preferences.trim()) {
      setError('Please enter your preferences or ingredients.');
      return;
    }

    setIsLoading(true);
    setRecipe(null);
    setError(null);
    setIsImageLoading(false);

    try {
      const dietaryInfo = filters.length > 0 ? `(${filters.join(', ')})` : '';
      const fullPreferences = `${preferences.trim()} ${dietaryInfo}`.trim();
      
      const result = await getHealthyRecipe(fullPreferences, profile);
      setRecipe(result); // Set recipe text content first
      setIsImageLoading(true);

      if (profile.plan === 'premium') {
        addMossMiles(5);
      }
      
      // Now, generate the image for the recipe
      try {
        const imageUrl = await generateRecipeImage(result.recipeName, result.description);
        setRecipe(prevRecipe => prevRecipe ? { ...prevRecipe, imageUrl } : null);
      } catch (imgError) {
        console.error("Could not generate recipe image:", imgError);
        // Fail gracefully, the recipe card will just not show an image.
      } finally {
        setIsImageLoading(false);
      }

    } catch (e) {
      setError("Sorry, we couldn't generate a recipe. Try being more specific or check the console for details.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg">
        <label htmlFor="recipe-input" className="block text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
          What do you want to cook today?
        </label>
        <textarea
          id="recipe-input"
          value={preferences}
          onChange={(e) => setPreferences(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder="e.g., high-protein, gluten-free, using chicken and broccoli"
          className="w-full h-28 p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 transition duration-150 ease-in-out disabled:opacity-50"
        />

        <div className="mt-4">
          <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
            Dietary Filters:
          </label>
          <div className="flex flex-wrap gap-2">
            {DIETARY_FILTERS.map((filter) => (
              <button
                key={filter}
                onClick={() => handleFilterToggle(filter)}
                disabled={isLoading}
                className={`px-3 py-1 text-sm font-medium rounded-full transition-all duration-200 transform hover:scale-105 disabled:opacity-50 ${
                  filters.includes(filter)
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="mt-4 w-full flex items-center justify-center bg-emerald-600 text-white font-bold py-3 px-4 rounded-md hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 dark:focus:ring-offset-slate-800 disabled:bg-slate-400 disabled:dark:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/20"
        >
          {isLoading ? (
            <>
              <Spinner />
              Generating Recipe...
            </>
          ) : (
            'Generate Recipe'
          )}
        </button>
      </div>

      {error && (
        <div className="mt-6 p-4 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 rounded-md">
          {error}
        </div>
      )}

      {recipe && (
        <div className="mt-6 animate-fade-in">
          <RecipeCard recipe={recipe} isImageLoading={isImageLoading} />
        </div>
      )}
    </div>
  );
};

export default RecipeGenerator;
