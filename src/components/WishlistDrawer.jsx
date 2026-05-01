import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const WishlistItem = ({ movie, onRemove }) => {
  const [copied, setCopied] = useState(false);

  const trailerUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    movie.title + ' trailer'
  )}`;

  const handleShare = () => {
    const text = `Check out ${movie.title}! ${trailerUrl}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="flex gap-4 bg-white/5 rounded-xl p-3 border border-white/10">
      <img
        src={movie.poster_path ? `https://image.tmdb.org/t/p/w200${movie.poster_path}` : 'https://via.placeholder.com/200x300?text=No+Poster'}
        alt={movie.title}
        className="w-16 h-24 object-cover rounded-lg"
      />
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-white font-semibold text-sm line-clamp-2">{movie.title}</h3>
          <p className="text-white/60 text-xs mt-1">⭐ {movie.vote_average}/10</p>
        </div>
        <div className="flex items-center gap-3 mt-2">
          <a
            href={trailerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 text-xs transition-colors"
          >
            Trailer
          </a>
          <button
            onClick={handleShare}
            className="text-green-400 hover:text-green-300 text-xs transition-colors"
          >
            {copied ? 'Copied!' : 'Share'}
          </button>
          <button
            onClick={() => onRemove(movie.id)}
            className="text-red-400 hover:text-red-300 text-xs transition-colors ml-auto"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

const WishlistDrawer = ({ isOpen, onClose, favorites, onRemove }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-96 max-w-full bg-gray-900/90 backdrop-blur-xl backdrop-saturate-150 border-l border-white/20 z-50 p-6 overflow-y-auto shadow-2xl"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white tracking-wider">TO WATCH LATER</h2>
              <button
                onClick={onClose}
                className="text-white/70 hover:text-white transition-colors text-2xl"
              >
                &times;
              </button>
            </div>

            {favorites.length === 0 ? (
              <p className="text-white/50 text-center mt-10">Your wishlist is empty.</p>
            ) : (
              <div className="space-y-4">
                {favorites.map((movie) => (
                  <WishlistItem key={movie.id} movie={movie} onRemove={onRemove} />
                ))}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default WishlistDrawer;
