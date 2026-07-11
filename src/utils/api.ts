import { Movie, MovieDetail } from '../types';
import { MOCK_TRENDING_MOVIES, MOCK_HOME_MOVIES, MOCK_DETAILS, getAlternativeServers } from './mockData';

const BASE_URL = 'https://api-xemoz-official.my.id/api/library/movie';

// Helper to check if a URL is valid
export const isValidUrl = (url: string) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Main fetcher with CORS proxy retry and offline fallback
async function fetchWithFallback<T>(url: string, fallbackData: T): Promise<{ data: T; isFallback: boolean; error?: string }> {
  try {
    // 1. Try Direct Fetch
    const response = await fetch(url);
    if (response.ok) {
      const json = await response.json();
      if (json && (json.success !== false)) {
        return { data: json as T, isFallback: false };
      }
    }
    throw new Error(`Direct fetch returned status ${response.status}`);
  } catch (directError: any) {
    console.warn(`Direct fetch failed: ${directError.message}. Retrying with CORS Proxy...`);

    // 2. Try CORS Proxy (AllOrigins Raw Proxy)
    try {
      const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
      const proxyResponse = await fetch(proxyUrl);
      if (proxyResponse.ok) {
        const json = await proxyResponse.json();
        if (json && (json.success !== false)) {
          return { data: json as T, isFallback: false };
        }
      }
      throw new Error(`Proxy fetch returned status ${proxyResponse.status}`);
    } catch (proxyError: any) {
      console.error(`Proxy fetch failed as well: ${proxyError.message}. Using offline mock data.`);
      
      // 3. Return Fallback Mock Data
      return { 
        data: fallbackData, 
        isFallback: true, 
        error: `Gagal memuat data dari server. Menampilkan database offline Veromove.` 
      };
    }
  }
}

// 1. Fetch Trending Movies
export async function getTrendingMovies(page: number = 1): Promise<{ movies: Movie[]; isFallback: boolean; total: number }> {
  const url = `${BASE_URL}/lk21-trending.php?page=${page}`;
  const fallback = { movies: MOCK_TRENDING_MOVIES, total: MOCK_TRENDING_MOVIES.length };
  
  const result = await fetchWithFallback<{ movies?: Movie[]; total?: number }>(url, fallback);
  
  // Normalize output
  const movies = result.data.movies || MOCK_TRENDING_MOVIES;
  const total = result.data.total || movies.length;
  
  return {
    movies,
    isFallback: result.isFallback,
    total
  };
}

// 2. Fetch Home Movies
export async function getHomeMovies(page: number = 1): Promise<{ movies: Movie[]; isFallback: boolean; total: number }> {
  const url = `${BASE_URL}/lk21-home.php?page=${page}`;
  const fallback = { movies: MOCK_HOME_MOVIES, total: MOCK_HOME_MOVIES.length };
  
  const result = await fetchWithFallback<{ movies?: Movie[]; total?: number }>(url, fallback);
  
  const movies = result.data.movies || MOCK_HOME_MOVIES;
  const total = result.data.total || movies.length;
  
  return {
    movies,
    isFallback: result.isFallback,
    total
  };
}

// 3. Search Movies
export async function searchMovies(query: string): Promise<{ results: Movie[]; isFallback: boolean; total: number }> {
  const url = `${BASE_URL}/lk21-search.php?query=${encodeURIComponent(query)}`;
  
  // Fallback: filter local mock databases by search query
  const filteredMock = [...MOCK_TRENDING_MOVIES, ...MOCK_HOME_MOVIES].filter(movie =>
    movie.title.toLowerCase().includes(query.toLowerCase())
  );
  // Remove duplicates
  const uniqueMock = filteredMock.filter((movie, index, self) =>
    index === self.findIndex((m) => m.title === movie.title)
  );
  
  const fallback = { results: uniqueMock, total: uniqueMock.length };
  
  const result = await fetchWithFallback<{ results?: Movie[]; total?: number }>(url, fallback);
  
  const results = result.data.results || uniqueMock;
  const total = result.data.total || results.length;
  
  return {
    results,
    isFallback: result.isFallback,
    total
  };
}

// 4. Fetch Movie Details
export async function getMovieDetail(movieUrl: string): Promise<{ detail: MovieDetail; isFallback: boolean }> {
  const url = `${BASE_URL}/lk21-detail.php?url=${encodeURIComponent(movieUrl)}`;
  
  // Find custom mock detail if matches
  const matchedMock = MOCK_DETAILS[movieUrl] || {
    title: extractTitleFromUrl(movieUrl),
    synopsis: "Sinopsis film belum tersedia di database kami. Silakan nikmati pemutaran film langsung di bawah ini.",
    year: extractYearFromTitle(extractTitleFromUrl(movieUrl)) || "2025",
    genre: "Action, Drama, Thriller",
    image: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80",
    url: movieUrl,
    rating: (7.0 + Math.random() * 2).toFixed(1),
    duration: "1h 48m",
    director: "Veromove Director",
    cast: "Veromove Starcast"
  };
  
  const fallback = { detail: matchedMock };
  const result = await fetchWithFallback<{ detail?: MovieDetail }>(url, fallback);
  
  let detail = result.data.detail || matchedMock;
  
  // Post-process values if they are default / unknown
  if (!detail.synopsis || detail.synopsis === "Sinopsis tidak tersedia" || detail.synopsis === "Tidak diketahui") {
    detail.synopsis = matchedMock.synopsis;
  }
  if (!detail.genre || detail.genre === "Tidak diketahui") {
    detail.genre = matchedMock.genre || "Action, Drama, Adventure";
  }
  if (!detail.year) {
    detail.year = matchedMock.year || "2025";
  }
  if (!detail.rating) {
    detail.rating = matchedMock.rating || (7.2 + Math.random() * 2).toFixed(1);
  }
  if (!detail.duration) {
    detail.duration = matchedMock.duration || "1h 52m";
  }
  if (!detail.director) {
    detail.director = matchedMock.director || "Director No-Name";
  }
  if (!detail.cast) {
    detail.cast = matchedMock.cast || "Top Casting Stars";
  }
  
  return {
    detail,
    isFallback: result.isFallback
  };
}

// 5. Fetch Stream Link
export async function getMovieStream(movieUrl: string, title: string): Promise<{ servers: { provider: string; url: string; quality?: string }[]; isFallback: boolean }> {
  const url = `${BASE_URL}/lk21-stream.php?url=${encodeURIComponent(movieUrl)}`;
  
  // Define custom mock servers
  const mockServers = getAlternativeServers(title, movieUrl);
  
  try {
    // Try to fetch from stream API
    const response = await fetch(url);
    if (response.ok) {
      const json = await response.json();
      if (json && json.success && json.streaming) {
        // If streaming is an array, we normalize it
        if (Array.isArray(json.streaming)) {
          const apiServers = json.streaming.map((item: any) => ({
            provider: item.provider || 'Server Streaming',
            url: item.url,
            quality: item.quality || 'HD'
          }));
          return { servers: [...apiServers, ...mockServers], isFallback: false };
        } else if (typeof json.streaming === 'string') {
          // If it is a string URL, we put it as Server 1
          return {
            servers: [
              { provider: 'Server Utama (API)', url: json.streaming, quality: 'Full HD' },
              ...mockServers
            ],
            isFallback: false
          };
        }
      }
    }
    
    // Retry with proxy
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    const proxyResponse = await fetch(proxyUrl);
    if (proxyResponse.ok) {
      const json = await proxyResponse.json();
      if (json && json.success && json.streaming) {
        if (Array.isArray(json.streaming)) {
          const apiServers = json.streaming.map((item: any) => ({
            provider: item.provider || 'Server Streaming (Proxy)',
            url: item.url,
            quality: item.quality || 'HD'
          }));
          return { servers: [...apiServers, ...mockServers], isFallback: false };
        } else if (typeof json.streaming === 'string') {
          return {
            servers: [
              { provider: 'Server Utama (Proxy)', url: json.streaming, quality: 'Full HD' },
              ...mockServers
            ],
            isFallback: false
          };
        }
      }
    }
  } catch (error) {
    console.warn(`Gagal memuat stream dari server: ${error}. Menggunakan server cadangan Veromove.`);
  }

  // Fallback to high-quality multi-servers
  return {
    servers: mockServers,
    isFallback: true
  };
}

// Utility to parse titles and clean them up
function extractTitleFromUrl(url: string): string {
  try {
    const trimmed = url.replace(/\/$/, ""); // remove trailing slash
    const segments = trimmed.split("/");
    const lastSegment = segments[segments.length - 1];
    
    // Replace hyphens with spaces and capitalize
    return lastSegment
      .split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  } catch {
    return "Film Populer";
  }
}

function extractYearFromTitle(title: string): string | null {
  const match = title.match(/\((\d{4})\)/);
  return match ? match[1] : null;
}
export { extractTitleFromUrl };
