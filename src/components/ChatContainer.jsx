import React, { useState, useEffect, useRef, useMemo } from 'react';
import MessageBubble from './MessageBubble';
import QuickReplyGroup from './QuickReplyGroup';
import MovieCard from './MovieCard';
import SkeletonCard from './SkeletonCard';
import { MOODS, REPAIR_OPTIONS, REFINEMENT_OPTIONS, FILTER_OPTIONS, fetchMoviesExcludingShown } from '../services/LogicEngine';

const INITIAL_MESSAGE = {
  id: Date.now(),
  sender: 'bot',
  type: 'text',
  content: "Hi there! I'm MoodMovie. How are you feeling today?",
};

const ChatContainer = ({ setCurrentMood, resetTrigger, favorites, onToggleFavorite }) => {
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('moodmovie_messages');
    return saved ? JSON.parse(saved) : [INITIAL_MESSAGE];
  });
  const [isTyping, setIsTyping] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  
  const [flowState, setFlowState] = useState(() => {
    return localStorage.getItem('moodmovie_flow_state') || 'MOOD';
  });
  
  const [selectedMood, setSelectedMood] = useState(() => {
    return localStorage.getItem('moodmovie_current_mood') || null;
  });
  
  const [repairChoice, setRepairChoice] = useState(() => {
    return localStorage.getItem('moodmovie_repair_choice') || null;
  });

  const [activeFilters, setActiveFilters] = useState(() => {
    const saved = localStorage.getItem('moodmovie_active_filters');
    return saved ? JSON.parse(saved) : {};
  });

  const [excludedGenres, setExcludedGenres] = useState(() => {
    const saved = localStorage.getItem('moodmovie_excluded_genres');
    return saved ? JSON.parse(saved) : [];
  });

  const [page, setPage] = useState(() => {
    const saved = localStorage.getItem('moodmovie_page');
    return saved ? parseInt(saved, 10) : 1;
  });

  const [moviePool, setMoviePool] = useState(() => {
    const saved = localStorage.getItem('moodmovie_pool');
    return saved ? JSON.parse(saved) : [];
  });

  const [poolIndex, setPoolIndex] = useState(() => {
    const saved = localStorage.getItem('moodmovie_pool_index');
    return saved ? parseInt(saved, 10) : 0;
  });

  const messagesEndRef = useRef(null);

  const shownMovieIds = useMemo(() => {
    const ids = new Set();
    for (const m of messages) {
      if (m.type === 'movie' && m.content?.id != null) ids.add(m.content.id);
    }
    return ids;
  }, [messages]);

  const shownMovieIdsRef = useRef(shownMovieIds);
  shownMovieIdsRef.current = shownMovieIds;

  useEffect(() => {
    if (resetTrigger > 0) {
      handleReset();
    }
  }, [resetTrigger]);

  useEffect(() => {
    localStorage.setItem('moodmovie_messages', JSON.stringify(messages));
    localStorage.setItem('moodmovie_flow_state', flowState);
    if (selectedMood) localStorage.setItem('moodmovie_current_mood', selectedMood);
    if (repairChoice) localStorage.setItem('moodmovie_repair_choice', repairChoice);
    localStorage.setItem('moodmovie_active_filters', JSON.stringify(activeFilters));
    localStorage.setItem('moodmovie_excluded_genres', JSON.stringify(excludedGenres));
    localStorage.setItem('moodmovie_page', page.toString());
    localStorage.setItem('moodmovie_pool', JSON.stringify(moviePool));
    localStorage.setItem('moodmovie_pool_index', poolIndex.toString());
  }, [messages, flowState, selectedMood, repairChoice, activeFilters, excludedGenres, page, moviePool, poolIndex]);

  useEffect(() => {
    if (selectedMood) {
      setCurrentMood(selectedMood);
    } else {
      setCurrentMood(null);
    }
  }, [selectedMood, setCurrentMood]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isFetching]);

  const addMessage = (message) => {
    setMessages((prev) => [...prev, { ...message, id: Date.now() + Math.random() }]);
  };

  const simulateBotTyping = (callback, delay = 1500) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      callback();
    }, delay);
  };

  const handleMoodSelect = (mood) => {
    addMessage({ sender: 'user', type: 'text', content: mood });
    setSelectedMood(mood);

    simulateBotTyping(() => {
      if (mood === MOODS.SAD || mood === MOODS.STRESSED || mood === MOODS.ANGRY || mood === MOODS.LONELY) {
        addMessage({
          sender: 'bot',
          type: 'text',
          content: `I see you're feeling ${mood.toLowerCase()}. What would you prefer right now?`,
        });
        setFlowState('REPAIR');
      } else {
        addMessage({
          sender: 'bot',
          type: 'text',
          content: `Glad to hear you're feeling ${mood.toLowerCase()}! Would you like to narrow this down, or should I just surprise you?`,
        });
        setFlowState('REFINEMENT');
      }
    });
  };

  const handleFeelingLucky = () => {
    const moodsArray = Object.values(MOODS);
    const randomMood = moodsArray[Math.floor(Math.random() * moodsArray.length)];
    
    addMessage({ sender: 'user', type: 'text', content: "Feeling Lucky 🎲" });
    setSelectedMood(randomMood);
    
    simulateBotTyping(() => {
      addMessage({ sender: 'bot', type: 'text', content: `Let's roll the dice! I'm sensing a ${randomMood.toLowerCase()} vibe...` });
      fetchAndDisplayMovies(randomMood, null, {}, [], 1, true);
    });
  };

  const handleRepairSelect = (choice) => {
    addMessage({ sender: 'user', type: 'text', content: choice });
    setRepairChoice(choice);

    simulateBotTyping(() => {
      addMessage({
        sender: 'bot',
        type: 'text',
        content: `Got it. Would you like to narrow this down, or should I just surprise you?`,
      });
      setFlowState('REFINEMENT');
    });
  };

  const handleRefinementSelect = (choice) => {
    addMessage({ sender: 'user', type: 'text', content: choice });
    
    if (choice === REFINEMENT_OPTIONS.SURPRISE) {
      simulateBotTyping(() => {
        addMessage({ sender: 'bot', type: 'text', content: "Surprise it is! Let me find some movies for you..." });
        fetchAndDisplayMovies(selectedMood, repairChoice, activeFilters, excludedGenres, 1);
      });
    } else {
      simulateBotTyping(() => {
        addMessage({ sender: 'bot', type: 'text', content: "Let's narrow it down. What kind of cinema do you prefer?" });
        setFlowState('FILTERS_LANGUAGE');
      });
    }
  };

  const handleFilterLanguage = (choice) => {
    addMessage({ sender: 'user', type: 'text', content: choice });
    setActiveFilters(prev => ({ ...prev, language: choice }));
    
    simulateBotTyping(() => {
      addMessage({ sender: 'bot', type: 'text', content: "And what format are you in the mood for?" });
      setFlowState('FILTERS_FORMAT');
    });
  };

  const handleFilterFormat = (choice) => {
    addMessage({ sender: 'user', type: 'text', content: choice });
    setActiveFilters(prev => ({ ...prev, format: choice }));
    
    simulateBotTyping(() => {
      addMessage({ sender: 'bot', type: 'text', content: "Finally, what era of movies?" });
      setFlowState('FILTERS_ERA');
    });
  };

  const handleFilterEra = (choice) => {
    addMessage({ sender: 'user', type: 'text', content: choice });
    const newFilters = { ...activeFilters, era: choice };
    setActiveFilters(newFilters);
    
    simulateBotTyping(() => {
      addMessage({ sender: 'bot', type: 'text', content: "Perfect. Let me find the best matches for you..." });
      fetchAndDisplayMovies(selectedMood, repairChoice, newFilters, excludedGenres, 1);
    });
  };

  const displayMoviesFromPool = (pool, startIndex, isLucky = false) => {
    const moviesToShow = isLucky ? pool.slice(0, 1) : pool.slice(startIndex, startIndex + 5);
    
    if (moviesToShow.length > 0) {
      addMessage({
        sender: 'bot',
        type: 'text',
        content: startIndex === 0 && !isLucky ? "Here are some recommendations I found for you:" : (isLucky ? "Here's your lucky pick!" : "Here are some more options:"),
      });
      moviesToShow.forEach((movie, index) => {
        setTimeout(() => {
          addMessage({ sender: 'bot', type: 'movie', content: movie });
        }, index * 500);
      });
    } else {
      addMessage({
        sender: 'bot',
        type: 'text',
        content: "I'm sorry, I couldn't find any more movies matching that criteria.",
      });
    }
    
    setTimeout(() => {
       addMessage({
          sender: 'bot',
          type: 'text',
          content: "What would you like to do next?",
       });
    }, moviesToShow.length * 500 + 1000);
  };

  const fetchAndDisplayMovies = async (mood, repair, filters, excluded, pageNum, isLucky = false) => {
    setFlowState('RESULTS');
    setPage(pageNum);
    setIsFetching(true);
    
    const startTime = Date.now();
    
    const results = await fetchMoviesExcludingShown({
      mood,
      repairChoice: repair,
      filters,
      excludedGenres: excluded,
      startPage: pageNum,
      excludeMovieIds: [...shownMovieIdsRef.current],
      targetCount: isLucky ? 24 : 20,
      maxPagesToScan: isLucky ? 25 : 15,
    });
    
    // Ensure the skeleton loaders show for at least 1.5 seconds to simulate "thinking"
    const elapsedTime = Date.now() - startTime;
    const minLoadingTime = 1500;
    if (elapsedTime < minLoadingTime) {
      await new Promise(resolve => setTimeout(resolve, minLoadingTime - elapsedTime));
    }
    
    setIsFetching(false);
    
    if (isLucky) {
      // Fetch many candidates, then pick one at random
      const pick =
        results.length > 0
          ? results[Math.floor(Math.random() * results.length)]
          : null;
      const luckyPool = pick ? [pick] : [];
      setMoviePool(luckyPool);
      setPoolIndex(0);
      displayMoviesFromPool(luckyPool, 0, true);
    } else {
      setMoviePool(results);
      setPoolIndex(0);
      displayMoviesFromPool(results, 0);
    }
  };

  const handleGiveMeMore = () => {
    addMessage({ sender: 'user', type: 'text', content: "Give me something else" });
    
    if (poolIndex + 5 < moviePool.length) {
      const newIndex = poolIndex + 5;
      setPoolIndex(newIndex);
      simulateBotTyping(() => {
        displayMoviesFromPool(moviePool, newIndex);
      }, 500); // Shorter typing delay for instant feel
    } else {
      fetchAndDisplayMovies(selectedMood, repairChoice, activeFilters, excludedGenres, page + 1);
    }
  };

  const handleNotForMe = (movie) => {
    addMessage({ sender: 'user', type: 'text', content: `Not for me: ${movie.title}` });
    
    // Extract primary genre to exclude
    const primaryGenre = movie.genre_ids && movie.genre_ids.length > 0 ? movie.genre_ids[0] : null;
    let newExcluded = [...excludedGenres];
    if (primaryGenre && !newExcluded.includes(primaryGenre)) {
      newExcluded.push(primaryGenre);
    }
    
    setExcludedGenres(newExcluded);
    
    simulateBotTyping(() => {
      addMessage({ sender: 'bot', type: 'text', content: "Got it. I'll adjust my recommendations and find something else." });
      fetchAndDisplayMovies(selectedMood, repairChoice, activeFilters, newExcluded, 1);
    });
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setSelectedMood(null);
    setCurrentMood(null);
    setRepairChoice(null);
    setActiveFilters({});
    setExcludedGenres([]);
    setPage(1);
    setMoviePool([]);
    setPoolIndex(0);
    setFlowState('MOOD');
    localStorage.clear();
  };

  const renderOptions = () => {
    if (isTyping || isFetching) return null;

    const lastMessage = messages[messages.length - 1];
    if (lastMessage.sender === 'user') return null;

    if (flowState === 'MOOD') {
      const moodOptions = [...Object.values(MOODS), 'Feeling Lucky 🎲'];
      return <QuickReplyGroup 
        options={moodOptions} 
        onSelect={(choice) => choice === 'Feeling Lucky 🎲' ? handleFeelingLucky() : handleMoodSelect(choice)} 
      />;
    }
    if (flowState === 'REPAIR') {
      return <QuickReplyGroup options={Object.values(REPAIR_OPTIONS)} onSelect={handleRepairSelect} />;
    }
    if (flowState === 'REFINEMENT') {
      return <QuickReplyGroup options={Object.values(REFINEMENT_OPTIONS)} onSelect={handleRefinementSelect} />;
    }
    if (flowState === 'FILTERS_LANGUAGE') {
      return <QuickReplyGroup options={Object.values(FILTER_OPTIONS.LANGUAGE)} onSelect={handleFilterLanguage} />;
    }
    if (flowState === 'FILTERS_FORMAT') {
      return <QuickReplyGroup options={Object.values(FILTER_OPTIONS.FORMAT)} onSelect={handleFilterFormat} />;
    }
    if (flowState === 'FILTERS_ERA') {
      return <QuickReplyGroup options={Object.values(FILTER_OPTIONS.ERA)} onSelect={handleFilterEra} />;
    }
    if (flowState === 'RESULTS' && lastMessage.content === "What would you like to do next?") {
      return (
        <div className="flex flex-wrap gap-2 mb-4 justify-start">
          <button
            onClick={handleGiveMeMore}
            className="px-4 py-2 bg-blue-600/80 hover:bg-blue-600 backdrop-blur-md backdrop-saturate-150 border border-white/30 text-white rounded-full text-sm transition-colors duration-200 shadow-lg"
          >
            Give me something else
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-md backdrop-saturate-150 border border-white/30 text-white rounded-full text-sm transition-colors duration-200 shadow-lg"
          >
            Start over
          </button>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex flex-col h-full w-full max-w-3xl mx-auto p-4 md:p-6 overflow-hidden">
      <div className="flex-1 overflow-y-auto pr-2 pb-4 space-y-4 scrollbar-hide">
        {messages.map((msg) => {
          if (msg.type === 'movie') {
            const isFavorite = favorites.some(f => f.id === msg.content.id);
            return (
              <MovieCard 
                key={msg.id} 
                movie={msg.content} 
                onNotForMe={handleNotForMe} 
                isFavorite={isFavorite}
                onToggleFavorite={onToggleFavorite}
              />
            );
          }
          return <MessageBubble key={msg.id} message={msg} />;
        })}
        
        {isFetching && (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        )}

        {isTyping && !isFetching && (
          <div className="flex justify-start mb-4">
            <div className="bg-white/10 backdrop-blur-md backdrop-saturate-150 border border-white/30 rounded-2xl rounded-tl-none p-4 flex space-x-2 shadow-lg">
              <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="pt-4">
        {renderOptions()}
      </div>
    </div>
  );
};

export default ChatContainer;
