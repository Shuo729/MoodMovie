import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ChatContainer from './components/ChatContainer';
import WishlistDrawer from './components/WishlistDrawer';
import { MOODS } from './services/LogicEngine';

function App() {
  const [currentMood, setCurrentMood] = useState(() => {
    return localStorage.getItem('moodmovie_current_mood') || null;
  });
  
  const [resetTrigger, setResetTrigger] = useState(0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('moodmovie_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('moodmovie_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (movie) => {
    setFavorites(prev => {
      const isFav = prev.find(m => m.id === movie.id);
      if (isFav) {
        return prev.filter(m => m.id !== movie.id);
      } else {
        return [...prev, movie];
      }
    });
  };

  const removeFavorite = (id) => {
    setFavorites(prev => prev.filter(m => m.id !== id));
  };

  const getBackgroundGradient = () => {
    switch (currentMood) {
      case MOODS.SAD:
        return 'linear-gradient(135deg, #1e3a8a, #3b82f6)'; // Blue
      case MOODS.STRESSED:
        return 'linear-gradient(135deg, #064e3b, #10b981)'; // Emerald
      case MOODS.HAPPY:
        return 'linear-gradient(135deg, #d97706, #f59e0b)'; // Amber
      case MOODS.BORED:
        return 'linear-gradient(135deg, #4c1d95, #8b5cf6)'; // Purple
      case MOODS.INSPIRED:
        return 'linear-gradient(135deg, #0f766e, #34d399)'; // Teal
      case MOODS.ROMANTIC:
        return 'linear-gradient(135deg, #be185d, #f43f5e)'; // Rose
      case MOODS.LONELY:
        return 'linear-gradient(135deg, #3730a3, #8b5cf6)'; // Indigo/Purple
      case MOODS.ADVENTUROUS:
        return 'linear-gradient(135deg, #c2410c, #f97316)'; // Orange
      case MOODS.ANGRY:
        return 'linear-gradient(135deg, #7f1d1d, #ef4444)'; // Red
      default:
        return 'linear-gradient(135deg, #111827, #374151)'; // Gray
    }
  };

  const handleHeaderClick = () => {
    setResetTrigger(prev => prev + 1);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <AnimatePresence>
        <motion.div
          key={currentMood || 'default'}
          className="absolute inset-0 z-0"
          style={{
            background: getBackgroundGradient(),
            backgroundSize: '200% 200%',
          }}
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
          }}
          transition={{
            opacity: { duration: 1 },
            backgroundPosition: { duration: 15, repeat: Infinity, ease: 'linear' },
          }}
          exit={{ opacity: 0 }}
        />
      </AnimatePresence>
      
      <div className="relative z-10 flex flex-col h-screen">
        <header className="w-full p-4 flex justify-between items-center border-b border-white/10 backdrop-blur-sm">
          <div className="w-10"></div> {}
          <h1 
            onClick={handleHeaderClick}
            className="text-white/80 font-semibold tracking-wider cursor-pointer hover:text-white transition-colors"
          >
            MOODMOVIE
          </h1>
          <button 
            onClick={() => setIsDrawerOpen(true)}
            className="w-10 h-10 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            title="Wishlist"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
          </button>
        </header>
        <main className="flex-1 overflow-hidden">
          <ChatContainer 
            setCurrentMood={setCurrentMood} 
            resetTrigger={resetTrigger} 
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
          />
        </main>
      </div>

      <WishlistDrawer 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
        favorites={favorites}
        onRemove={removeFavorite}
      />
    </div>
  );
}

export default App;
