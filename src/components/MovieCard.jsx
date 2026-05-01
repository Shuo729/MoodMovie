import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const OVERVIEW_EXPAND_THRESHOLD = 120;

const MovieCard = ({ movie, onNotForMe, isFavorite, onToggleFavorite }) => {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const overview = movie.overview?.trim() || '';
  const canExpandOverview = overview.length > OVERVIEW_EXPAND_THRESHOLD;

  useEffect(() => {
    setIsExpanded(false);
  }, [movie.id]);

  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : 'https://via.placeholder.com/500x750?text=No+Poster';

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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex w-full mb-4 justify-start"
    >
      <motion.div 
        whileHover={{ y: -4, boxShadow: "0px 12px 30px rgba(0,0,0,0.3)" }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="flex flex-col md:flex-row bg-white/10 backdrop-blur-md backdrop-saturate-150 border border-white/30 shadow-lg rounded-2xl overflow-hidden max-w-[90%] md:max-w-[70%] w-full"
      >
        <img
          src={posterUrl}
          alt={movie.title}
          className="w-full md:w-1/3 object-cover"
        />
        <div className="p-4 flex flex-col justify-between text-white w-full md:w-2/3 relative">
          
          <div className="absolute top-4 right-4 flex gap-2">
            <button 
              onClick={handleShare}
              className="w-8 h-8 flex items-center justify-center bg-black/40 hover:bg-black/60 rounded-full transition-colors"
              title="Share"
            >
              {copied ? '✓' : '🔗'}
            </button>
            {onToggleFavorite && (
              <button 
                onClick={() => onToggleFavorite(movie)}
                className="w-8 h-8 flex items-center justify-center bg-black/40 hover:bg-black/60 rounded-full transition-colors text-white"
                title={isFavorite ? "Remove from Wishlist" : "Add to Wishlist"}
              >
                {isFavorite ? (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-red-500">
                    <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                  </svg>
                )}
              </button>
            )}
          </div>

          <div className="pr-16">
            <h3 className="text-lg font-bold mb-1">{movie.title}</h3>
            <p className="text-xs text-gray-300 mb-2">
              Rating: {movie.vote_average}/10 | Released: {movie.release_date}
            </p>
            {overview ? (
              <div className="mb-2">
                <p
                  className={`text-sm text-white/90 leading-relaxed ${!isExpanded ? 'line-clamp-3' : ''}`}
                >
                  {overview}
                </p>
                {canExpandOverview && (
                  <button
                    type="button"
                    onClick={() => setIsExpanded((v) => !v)}
                    className="mt-1.5 text-xs font-medium text-white/70 hover:text-white transition-colors underline decoration-white/30 underline-offset-2 hover:decoration-white/60"
                  >
                    {isExpanded ? 'Show less' : 'Read more'}
                  </button>
                )}
              </div>
            ) : (
              <p className="text-sm text-white/50 mb-2">No overview available.</p>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-2 mt-auto">
            <a
              href={trailerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 text-center bg-red-600/90 hover:bg-red-600 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors backdrop-blur-md"
            >
              Watch Trailer
            </a>
            {onNotForMe && (
              <button
                onClick={() => onNotForMe(movie)}
                className="flex-1 text-center bg-white/10 hover:bg-white/20 border border-white/30 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors backdrop-blur-md"
              >
                Not for me
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default MovieCard;
