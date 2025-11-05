
import React, { useState } from 'react';
import { UserProfileProvider } from './context/UserProfileContext';
import RecipeGenerator from './features/RecipeGenerator/RecipeGenerator';
import HomePage from './features/HomePage/HomePage';
import WellnessChat from './features/Chat/WellnessChat';
import ImageEditor from './features/ImageEditor/ImageEditor';

const App: React.FC = () => {
  const [isAppEntered, setIsAppEntered] = useState(false);
  // FIX: Add 'editor' to the active view state to support the ImageEditor component.
  const [activeView, setActiveView] = useState<'recipe' | 'chat' | 'editor'>('recipe');

  if (!isAppEntered) {
    return <HomePage onEnterApp={() => setIsAppEntered(true)} />;
  }

  return (
    <UserProfileProvider>
      <div className="min-h-screen text-slate-800 dark:text-slate-200">
        <header className="bg-white dark:bg-slate-800 shadow-md sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-500 to-cyan-500 dark:from-emerald-400 dark:to-cyan-400">
              NutriPulse <span className="text-slate-600 dark:text-slate-300">AI</span>
            </h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400">Your personal assistant for a healthier lifestyle.</p>
            <nav className="mt-4 border-t border-slate-200 dark:border-slate-700 pt-4">
              <button
                onClick={() => setActiveView('recipe')}
                className={`px-4 py-2 text-sm font-medium rounded-md mr-2 transition-all duration-300 transform hover:-translate-y-0.5 ${
                  activeView === 'recipe'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'
                }`}
              >
                Recipe Generator
              </button>
              <button
                onClick={() => setActiveView('chat')}
                className={`px-4 py-2 text-sm font-medium rounded-md mr-2 transition-all duration-300 transform hover:-translate-y-0.5 ${
                  activeView === 'chat'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'
                }`}
              >
                Wellness Chat
              </button>
              {/* FIX: Add a navigation button for the new Image Editor feature. */}
              <button
                onClick={() => setActiveView('editor')}
                className={`px-4 py-2 text-sm font-medium rounded-md mr-2 transition-all duration-300 transform hover:-translate-y-0.5 ${
                  activeView === 'editor'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'
                }`}
              >
                Image Editor
              </button>
            </nav>
          </div>
        </header>
        <main className="container mx-auto p-4">
          {activeView === 'recipe' && <RecipeGenerator />}
          {activeView === 'chat' && <WellnessChat />}
          {/* FIX: Conditionally render the ImageEditor component when its view is active. */}
          {activeView === 'editor' && <ImageEditor />}
        </main>
        <footer className="text-center p-4 text-xs text-slate-400 dark:text-slate-500">
            <p>Powered by Luminara Digital. Create healthy meals in seconds.</p>
        </footer>
      </div>
    </UserProfileProvider>
  );
};

export default App;
