const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';

export const MOODS = {
  SAD: 'Sad',
  STRESSED: 'Stressed',
  HAPPY: 'Happy',
  BORED: 'Bored',
  INSPIRED: 'Inspired',
  ROMANTIC: 'Romantic',
  LONELY: 'Lonely',
  ADVENTUROUS: 'Adventurous',
  ANGRY: 'Angry',
};

export const REPAIR_OPTIONS = {
  CHEER_UP: 'Something to cheer me up',
  MATCH_VIBE: 'Something to match my vibe',
};

export const REFINEMENT_OPTIONS = {
  NARROW: 'Narrow it down',
  SURPRISE: 'Surprise me',
};

export const FILTER_CATEGORIES = {
  LANGUAGE: 'Language/Region',
  FORMAT: 'Format',
  ERA: 'Era',
};

export const FILTER_OPTIONS = {
  LANGUAGE: {
    EAST_ASIAN: 'East Asian (China, Japan, Korea)',
    EUROPEAN: 'European Cinema',
    HOLLYWOOD: 'Hollywood Blockbusters',
    OTHER: 'Other International',
  },
  FORMAT: {
    ANIMATION: 'Anime/Animation',
    LIVE_ACTION: 'Live Action',
  },
  ERA: {
    MODERN: 'Modern Hits',
    CLASSICS: '2000s Classics',
  },
};

export const mapMoodToGenres = (mood, repairChoice) => {
  let genres = '28|35|18';
  let keywords = '';

  if (mood === MOODS.SAD) {
    if (repairChoice === REPAIR_OPTIONS.CHEER_UP) genres = '35|10751'; // Comedy, Family
    if (repairChoice === REPAIR_OPTIONS.MATCH_VIBE) genres = '18'; // Drama
  } else if (mood === MOODS.STRESSED) {
    if (repairChoice === REPAIR_OPTIONS.CHEER_UP) genres = '35'; // Comedy
    if (repairChoice === REPAIR_OPTIONS.MATCH_VIBE) genres = '99'; // Documentary
  } else if (mood === MOODS.HAPPY) {
    genres = '28|12'; // Action, Adventure
  } else if (mood === MOODS.BORED) {
    genres = '878|53'; // Sci-Fi, Thriller
  } else if (mood === MOODS.INSPIRED) {
    genres = '99|36'; // Documentary, History
  } else if (mood === MOODS.ROMANTIC) {
    genres = '10749'; // Romance
    keywords = '9799|9826'; // romantic comedy, love
  } else if (mood === MOODS.LONELY) {
    genres = '18|10402'; // Drama, Music
    keywords = '173251'; // loneliness
  } else if (mood === MOODS.ADVENTUROUS) {
    genres = '12|28'; // Adventure, Action
  } else if (mood === MOODS.ANGRY) {
    genres = '28|80'; // Action, Crime
  }

  return { genres, keywords };
};

export const fetchMoviesByMood = async ({ mood, repairChoice = null, filters = {}, excludedGenres = [], page = 1 }) => {
  let { genres: initialGenres, keywords } = mapMoodToGenres(mood, repairChoice);
  
  // Filter out any excluded genres from the required genres list to prevent API contradictions
  let genresArray = initialGenres.split('|').filter(g => !excludedGenres.includes(Number(g)));
  let genres = genresArray.join('|');
  
  const currentYear = new Date().getFullYear();
  let minReleaseDate = `${currentYear - 15}-01-01`;
  let maxReleaseDate = `${currentYear}-12-31`;
  let withOriginalLanguage = 'en';
  let withoutOriginalLanguage = '';
  let withoutGenres = excludedGenres.join(',');

  // Apply Filters
  if (filters.language === FILTER_OPTIONS.LANGUAGE.EAST_ASIAN) {
    withOriginalLanguage = 'zh|ja|ko|th';
  } else if (filters.language === FILTER_OPTIONS.LANGUAGE.EUROPEAN) {
    withOriginalLanguage = 'fr|es|it|de|sv|da|nl|pt';
  } else if (filters.language === FILTER_OPTIONS.LANGUAGE.HOLLYWOOD) {
    withOriginalLanguage = 'en';
  } else if (filters.language === FILTER_OPTIONS.LANGUAGE.OTHER) {
    withoutOriginalLanguage = 'en|zh|ja|ko|fr|es|it|de|th|sv|da|nl|pt';
    withOriginalLanguage = '';
  }

  if (filters.format === FILTER_OPTIONS.FORMAT.ANIMATION) {
    if (!excludedGenres.includes(16)) {
      genres += genres ? '|16' : '16'; // Add Animation
    }
  } else if (filters.format === FILTER_OPTIONS.FORMAT.LIVE_ACTION) {
    withoutGenres += withoutGenres ? ',16' : '16'; // Exclude Animation
  }

  if (filters.era === FILTER_OPTIONS.ERA.CLASSICS) {
    minReleaseDate = '2000-01-01';
    maxReleaseDate = '2009-12-31';
  } else if (filters.era === FILTER_OPTIONS.ERA.MODERN) {
    minReleaseDate = '2010-01-01';
  }

  try {
    let url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&vote_average.gte=6.5&primary_release_date.gte=${minReleaseDate}&primary_release_date.lte=${maxReleaseDate}&sort_by=popularity.desc&page=${page}`;
    
    if (genres) {
      url += `&with_genres=${genres}`;
    }
    if (keywords) {
      url += `&with_keywords=${keywords}`;
    }
    if (withOriginalLanguage) {
      url += `&with_original_language=${withOriginalLanguage}`;
    }
    if (withoutOriginalLanguage) {
      url += `&without_original_language=${withoutOriginalLanguage}`;
    }
    if (withoutGenres) {
      url += `&without_genres=${withoutGenres}`;
    }

    const response = await fetch(url);
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('Error fetching movies:', error);
    return [];
  }
};

export async function fetchMoviesExcludingShown({
  mood,
  repairChoice = null,
  filters = {},
  excludedGenres = [],
  excludeMovieIds = [],
  startPage = 1,
  targetCount = 20,
  maxPagesToScan = 15,
}) {
  const seen = new Set(excludeMovieIds.map(Number));
  const out = [];
  let page = startPage;
  const lastPage = startPage + maxPagesToScan - 1;

  while (out.length < targetCount && page <= lastPage) {
    const batch = await fetchMoviesByMood({
      mood,
      repairChoice,
      filters,
      excludedGenres,
      page,
    });
    if (!batch.length) break;
    for (const movie of batch) {
      if (movie?.id != null && !seen.has(movie.id)) {
        seen.add(movie.id);
        out.push(movie);
        if (out.length >= targetCount) break;
      }
    }
    page++;
  }

  return out;
}
