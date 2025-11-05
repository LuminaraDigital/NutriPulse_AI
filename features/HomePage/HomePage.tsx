
import React from 'react';

interface HomePageProps {
  onEnterApp: () => void;
}

const FeatureCard: React.FC<{ icon: string; title: string; description: string }> = ({ icon, title, description }) => (
  <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 transform transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-500/10 hover:border-emerald-500/50">
    <div className="text-emerald-400 text-4xl mb-4">{icon}</div>
    <h3 className="text-xl font-bold text-slate-100 mb-2">{title}</h3>
    <p className="text-slate-400">{description}</p>
  </div>
);

const HomePage: React.FC<HomePageProps> = ({ onEnterApp }) => {
  return (
    <div className="min-h-screen bg-slate-900 text-white overflow-hidden">
      <div className="absolute inset-0 bg-grid-slate-700/20 [mask-image:linear-gradient(to_bottom,white_20%,transparent_75%)]"></div>
      
      <div className="relative container mx-auto px-4 py-16 flex flex-col items-center justify-center text-center z-10">
        
        {/* Hero Section */}
        <div 
          className="w-full max-w-4xl p-8 rounded-2xl animate-fade-in [transform-style:preserve-3d]"
          style={{
            background: 'radial-gradient(ellipse at 50% 50%, rgba(16, 185, 129, 0.1), transparent 70%)',
          }}
        >
          <div className="animate-float">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
              NutriPulse AI
            </h1>
            <p className="mt-4 text-lg md:text-xl text-slate-300 max-w-2xl mx-auto">
              Transform your health with personalized recipes, stunning food imagery, and intelligent meal planning.
            </p>
            <div className="mt-10">
              <button
                onClick={onEnterApp}
                className="bg-emerald-500 text-white font-bold text-lg py-4 px-10 rounded-full transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-emerald-500/40 focus:outline-none focus:ring-4 focus:ring-emerald-400/50"
              >
                Launch App
              </button>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-24 w-full max-w-5xl">
          <h2 className="text-3xl font-bold mb-10">What You Can Do</h2>
          {/* FIX: Add a feature card for the Image Editor and adjust grid for a 3-column layout on medium screens. */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon="🍳"
              title="Instant Recipes"
              description="Generate delicious, healthy recipes from any ingredients or dietary preference."
            />
            <FeatureCard 
              icon="💬"
              title="Wellness Chat"
              description="Get instant answers to your wellness questions from your personalized AI assistant."
            />
            <FeatureCard 
              icon="🎨"
              title="AI Image Editor"
              description="Upload your food photos and let AI edit them with simple text prompts."
            />
          </div>
        </div>

        {/* Partner Section */}
        <div className="mt-24 w-full max-w-2xl bg-slate-800/30 border border-slate-700 rounded-2xl p-8">
           <h2 className="text-2xl font-bold mb-2">Our Trusted Partner</h2>
           <p className="text-slate-400 mb-6">Elevate your wellness journey with premium sea moss products.</p>
           <a
             href="https://seamossvibes.com.au/"
             target="_blank"
             rel="noopener noreferrer"
             className="inline-block bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold py-3 px-8 rounded-full animate-pulse-glow"
           >
             Visit SeaMossVibes
           </a>
        </div>

      </div>

      <footer className="relative text-center p-6 text-sm text-slate-500 z-10">
        <p>Powered by Luminara Digital. Create healthy meals in seconds.</p>
      </footer>
    </div>
  );
};

export default HomePage;
