import { useState, useEffect } from 'react';
import { Bookmark, History, Sparkles, SlidersHorizontal, ChevronRight, AlertTriangle, ArrowUp, RefreshCw, Clapperboard } from 'lucide-react';
import { Movie } from './types';
import { getTrendingMovies, getHomeMovies, searchMovies } from './utils/api';
import Header from './components/Header';
import HeroSlider from './components/HeroSlider';
import MovieCard from './components/MovieCard';
import MovieDetailModal from './components/MovieDetailModal';
import Footer from './components/Footer';

export default function App() {
  // Navigation & Searches
  const [activeTab, setActiveTab] = useState<'home' | 'trending' | 'watchlist' | 'history' | 'search'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');

  // Movie collections
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [homeMovies, setHomeMovies] = useState<Movie[]>([]);
  const [searchResults, setSearchResults] = useState<Movie[]>([]);

  // Loading states
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [loadingHome, setLoadingHome] = useState(true);
  const [loadingSearch, setLoadingSearch] = useState(false);

  // Pagination
  const [trendingPage, setTrendingPage] = useState(1);
  const [homePage, setHomePage] = useState(1);

  // Selected movie for Player Modal
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  // Watchlist & History persistence
  const [watchlist, setWatchlist] = useState<Movie[]>([]);
  const [watchHistory, setWatchHistory] = useState<Movie[]>([]);

  // Connectivity modes (tells user if we had to use proxy/mock backups due to browser CORS blocks)
  const [isTrendingFallback, setIsTrendingFallback] = useState(false);
  const [isHomeFallback, setIsHomeFallback] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Load Watchlist and History from localStorage on boot
  useEffect(() => {
    try {
      const savedWatchlist = localStorage.getItem('veromove_watchlist');
      if (savedWatchlist) setWatchlist(JSON.parse(savedWatchlist));

      const savedHistory = localStorage.getItem('veromove_history');
      if (savedHistory) setWatchHistory(JSON.parse(savedHistory));
    } catch (e) {
      console.error('Failed to load local storage data', e);
    }
  }, []);

  // Listen for scroll to show scroll-to-top button
  useEffect(() => {
    const toggleVisibility = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  // Fetch Trending Movies
  const loadTrending = async (page: number) => {
    setLoadingTrending(true);
    try {
      const { movies, isFallback } = await getTrendingMovies(page);
      setTrendingMovies(movies);
      setIsTrendingFallback(isFallback);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingTrending(false);
    }
  };

  // Fetch Home Movies
  const loadHome = async (page: number) => {
    setLoadingHome(true);
    try {
      const { movies, isFallback } = await getHomeMovies(page);
      setHomeMovies(movies);
      setIsHomeFallback(isFallback);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingHome(false);
    }
  };

  useEffect(() => {
    loadTrending(trendingPage);
  }, [trendingPage]);

  useEffect(() => {
    loadHome(homePage);
  }, [homePage]);

  // Handle movie searches
  const handleSearchSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setActiveTab('search');
    setLoadingSearch(true);
    try {
      const { results } = await searchMovies(searchQuery);
      setSearchResults(results);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setLoadingSearch(false);
    }
  };

  // Watchlist (Bookmark) togglers
  const handleToggleWatchlist = (movie: Movie) => {
    let updatedList = [...watchlist];
    const isBookmarked = watchlist.some((item) => item.url === movie.url);

    if (isBookmarked) {
      updatedList = watchlist.filter((item) => item.url !== movie.url);
    } else {
      updatedList.push(movie);
    }

    setWatchlist(updatedList);
    localStorage.setItem('veromove_watchlist', JSON.stringify(updatedList));
  };

  const isInWatchlist = (url: string) => {
    return watchlist.some((item) => item.url === url);
  };

  // History management
  const handleAddToHistory = (movie: Movie) => {
    // Add to history without duplicates (push to index 0)
    const filteredHistory = watchHistory.filter((item) => item.url !== movie.url);
    const updatedHistory = [movie, ...filteredHistory].slice(0, 24); // Limit history to last 24 movies

    setWatchHistory(updatedHistory);
    localStorage.setItem('veromove_history', JSON.stringify(updatedHistory));
  };

  const handleClearHistory = () => {
    if (window.confirm("Apakah Anda yakin ingin menghapus semua riwayat nonton?")) {
      setWatchHistory([]);
      localStorage.removeItem('veromove_history');
    }
  };

  // Re-fetch all APIs
  const handleReconnectAPI = () => {
    loadTrending(1);
    loadHome(1);
    setTrendingPage(1);
    setHomePage(1);
  };

  // Scroll smoothly to top
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filter local listings by selected category pills on Beranda
  const filterByCategories = (moviesList: Movie[]) => {
    if (activeCategory === 'Semua') return moviesList;
    return moviesList.filter((m) => {
      const g = m.genre || '';
      return g.toLowerCase().includes(activeCategory.toLowerCase());
    });
  };

  // Combine lists of movies for search auto-completion/suggestions
  const allLoadedMovies = [...trendingMovies, ...homeMovies];
  const uniqueSuggestions = allLoadedMovies.filter(
    (movie, idx, self) => self.findIndex((m) => m.title === movie.title) === idx
  );

  return (
    <div className="bg-neutral-950 text-white min-h-screen font-sans select-none pb-2 flex flex-col">
      
      {/* Dynamic Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        handleSearchSubmit={handleSearchSubmit}
        watchlistCount={watchlist.length}
        historyCount={watchHistory.length}
        onSelectMovie={(movie) => {
          setSelectedMovie(movie);
        }}
        allMovies={uniqueSuggestions}
      />

      {/* Main Content Area with padding top to bypass fixed header */}
      <main className="flex-grow pt-20">

        {/* Global Connection / Offline Backup banner */}
        {(isTrendingFallback || isHomeFallback) && (
          <div className="bg-gradient-to-r from-red-950 via-neutral-900 to-red-950 border-b border-red-500/20 text-neutral-300 py-3 px-4 text-xs font-semibold flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 max-w-4xl">
              <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0 animate-bounce" />
              <span>
                <span className="text-red-500 font-extrabold">CORS / Koneksi Lambat Terdeteksi</span>: Veromove otomatis mengaktifkan database cadangan yang diamankan oleh sistem kami untuk kenyamanan streaming Anda tanpa hambatan.
              </span>
            </div>
            <button
              onClick={handleReconnectAPI}
              className="bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded-full font-bold flex items-center gap-1 cursor-pointer transition-all hover:scale-105"
            >
              <RefreshCw className="h-3 w-3" /> Coba Lagi
            </button>
          </div>
        )}

        {/* ==================== TAB: BERANDA (HOME) ==================== */}
        {activeTab === 'home' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            
            {/* Cinematic Carousel Banner */}
            <HeroSlider
              movies={trendingMovies}
              onSelectMovie={setSelectedMovie}
              onToggleWatchlist={handleToggleWatchlist}
              isInWatchlist={isInWatchlist}
            />

            {/* Movie Category Filters */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
              <div className="flex items-center justify-between gap-4 mb-4 flex-wrap border-b border-neutral-900 pb-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-red-500" />
                  <h3 className="text-sm font-black uppercase tracking-widest text-neutral-400">
                    Saring Berdasarkan Genre
                  </h3>
                </div>
                <span className="text-xs font-semibold text-neutral-500">
                  {activeCategory === 'Semua' ? 'Menampilkan seluruh film' : `Menampilkan film genre: ${activeCategory}`}
                </span>
              </div>
              
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                {['Semua', 'Action', 'Drama', 'Sci-Fi', 'Anime', 'Thriller', 'Horror', 'Animation'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 whitespace-nowrap cursor-pointer ${
                      activeCategory === cat
                        ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                        : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white border border-neutral-800/40'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Trending Section Box */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between mb-5">
                <div className="space-y-1">
                  <h2 className="text-lg md:text-xl font-black text-white flex items-center gap-2 tracking-wide">
                    <Sparkles className="h-5 w-5 text-red-500 fill-current animate-pulse" />
                    TRENDING SEKARANG (BOX OFFICE)
                  </h2>
                  <p className="text-xs text-neutral-400">Film-film paling hits dan banyak ditonton minggu ini</p>
                </div>
                <button
                  onClick={() => { setActiveTab('trending'); scrollToTop(); }}
                  className="text-red-500 hover:text-red-400 font-extrabold text-xs flex items-center gap-1 tracking-wider uppercase group"
                >
                  Lihat Semua <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {loadingTrending ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="animate-pulse space-y-3">
                      <div className="aspect-[2/3] bg-neutral-900 rounded-xl"></div>
                      <div className="h-4 bg-neutral-900 rounded w-2/3"></div>
                      <div className="h-3 bg-neutral-900 rounded w-1/3"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  {filterByCategories(trendingMovies).length === 0 ? (
                    <div className="bg-neutral-900/40 rounded-2xl p-8 border border-neutral-900 text-center text-neutral-500">
                      Gagal menemukan film trending dengan genre "{activeCategory}"
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-6">
                      {filterByCategories(trendingMovies).slice(0, 8).map((movie) => (
                        <MovieCard
                          key={movie.url}
                          movie={movie}
                          onSelectMovie={setSelectedMovie}
                          onToggleWatchlist={handleToggleWatchlist}
                          isFav={isInWatchlist(movie.url)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Latest Release / Home Section Box */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
              <div className="space-y-1 mb-5">
                <h2 className="text-lg md:text-xl font-black text-white flex items-center gap-2 tracking-wide">
                  <Clapperboard className="h-5 w-5 text-red-500" />
                  REKOMENDASI TERBARU (HOMEPAGE)
                </h2>
                <p className="text-xs text-neutral-400">Koleksi terupdate dengan kualitas jernih subtitle Indonesia</p>
              </div>

              {loadingHome ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="animate-pulse space-y-3">
                      <div className="aspect-[2/3] bg-neutral-900 rounded-xl"></div>
                      <div className="h-4 bg-neutral-900 rounded w-2/3"></div>
                      <div className="h-3 bg-neutral-900 rounded w-1/3"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  {filterByCategories(homeMovies).length === 0 ? (
                    <div className="bg-neutral-900/40 rounded-2xl p-8 border border-neutral-900 text-center text-neutral-500">
                      Gagal menemukan film terbaru dengan genre "{activeCategory}"
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-6">
                      {filterByCategories(homeMovies).map((movie) => (
                        <MovieCard
                          key={movie.url}
                          movie={movie}
                          onSelectMovie={setSelectedMovie}
                          onToggleWatchlist={handleToggleWatchlist}
                          isFav={isInWatchlist(movie.url)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        )}

        {/* ==================== TAB: TRENDING ALL ==================== */}
        {activeTab === 'trending' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b border-neutral-900 pb-5 mb-8">
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2">
                  <Sparkles className="text-red-500 h-7 w-7" />
                  FILM TRENDING LAYARKACA21
                </h1>
                <p className="text-xs sm:text-sm text-neutral-400">
                  Daftar box office trending terbaru langsung dari server LK21 API
                </p>
              </div>

              {/* Page Selector */}
              <div className="flex items-center gap-1.5 self-start md:self-end">
                <span className="text-xs font-bold text-neutral-500 mr-1.5">Halaman:</span>
                {[1, 2, 3].map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      setTrendingPage(p);
                      scrollToTop();
                    }}
                    className={`h-9 w-9 rounded-lg font-black text-xs transition-all ${
                      trendingPage === p
                        ? 'bg-red-600 text-white shadow shadow-red-600/30'
                        : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {loadingTrending ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="animate-pulse space-y-3">
                    <div className="aspect-[2/3] bg-neutral-900 rounded-xl"></div>
                    <div className="h-4 bg-neutral-900 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-6">
                {trendingMovies.map((movie) => (
                  <MovieCard
                    key={movie.url}
                    movie={movie}
                    onSelectMovie={setSelectedMovie}
                    onToggleWatchlist={handleToggleWatchlist}
                    isFav={isInWatchlist(movie.url)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB: SEARCH RESULTS ==================== */}
        {activeTab === 'search' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
            <div className="border-b border-neutral-900 pb-5 mb-8">
              <h1 className="text-2xl sm:text-3xl font-black">
                HASIL PENCARIAN
              </h1>
              <p className="text-sm text-neutral-400 mt-1">
                Ditemukan <span className="text-red-500 font-extrabold">{searchResults.length}</span> film untuk pencarian: <span className="text-white font-extrabold italic">"{searchQuery}"</span>
              </p>
            </div>

            {loadingSearch ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="animate-pulse space-y-3">
                    <div className="aspect-[2/3] bg-neutral-900 rounded-xl"></div>
                    <div className="h-4 bg-neutral-900 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                {searchResults.length === 0 ? (
                  <div className="bg-neutral-900/30 border border-neutral-900 rounded-3xl p-16 text-center max-w-xl mx-auto space-y-4">
                    <AlertTriangle className="h-12 w-12 text-red-500 mx-auto animate-bounce" />
                    <h4 className="text-lg font-bold text-white">Film Tidak Ditemukan</h4>
                    <p className="text-sm text-neutral-400">
                      Maaf, kami tidak dapat menemukan film yang cocok dengan "{searchQuery}". Silakan coba kata kunci lain atau putar film trending di bawah ini.
                    </p>
                    <button
                      onClick={() => { setActiveTab('home'); setSearchQuery(''); }}
                      className="bg-red-600 hover:bg-red-500 text-white text-xs font-bold py-3 px-6 rounded-xl cursor-pointer shadow-lg shadow-red-600/10"
                    >
                      Kembali ke Beranda
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-6">
                    {searchResults.map((movie) => (
                      <MovieCard
                        key={movie.url}
                        movie={movie}
                        onSelectMovie={setSelectedMovie}
                        onToggleWatchlist={handleToggleWatchlist}
                        isFav={isInWatchlist(movie.url)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB: WATCHLIST (BOOKMARKS) ==================== */}
        {activeTab === 'watchlist' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
            <div className="border-b border-neutral-900 pb-5 mb-8">
              <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2">
                <Bookmark className="text-red-500 h-7 w-7" />
                WATCHLIST SAYA
              </h1>
              <p className="text-sm text-neutral-400 mt-1">
                Simpan film-film favoritmu untuk ditonton nanti tanpa takut kehilangan jejak
              </p>
            </div>

            {watchlist.length === 0 ? (
              <div className="bg-neutral-900/30 border border-neutral-900 rounded-3xl p-16 text-center max-w-xl mx-auto space-y-4">
                <Bookmark className="h-12 w-12 text-red-500 mx-auto animate-pulse" />
                <h4 className="text-lg font-bold text-white">Watchlist Masih Kosong</h4>
                <p className="text-sm text-neutral-400">
                  Belum ada film yang kamu tambahkan. Temukan film seru di Beranda utama Veromove dan klik "Tambah Watchlist" untuk mendaftarkannya di sini.
                </p>
                <button
                  onClick={() => setActiveTab('home')}
                  className="bg-red-600 hover:bg-red-500 text-white text-xs font-bold py-3 px-6 rounded-xl cursor-pointer shadow-lg shadow-red-600/10"
                >
                  Mulai Jelajahi Film
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-6">
                {watchlist.map((movie) => (
                  <MovieCard
                    key={movie.url}
                    movie={movie}
                    onSelectMovie={setSelectedMovie}
                    onToggleWatchlist={handleToggleWatchlist}
                    isFav={true}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB: RECENT HISTORY ==================== */}
        {activeTab === 'history' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 border-b border-neutral-900 pb-5 mb-8">
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2">
                  <History className="text-red-500 h-7 w-7" />
                  RIWAYAT NONTON
                </h1>
                <p className="text-sm text-neutral-400">
                  Daftar film-film yang baru-baru ini Anda buka atau putar di Veromove
                </p>
              </div>

              {watchHistory.length > 0 && (
                <button
                  onClick={handleClearHistory}
                  className="bg-neutral-900 border border-neutral-800 hover:bg-red-600/10 hover:border-red-500/20 text-neutral-400 hover:text-red-500 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-colors"
                >
                  Hapus Semua Riwayat
                </button>
              )}
            </div>

            {watchHistory.length === 0 ? (
              <div className="bg-neutral-900/30 border border-neutral-900 rounded-3xl p-16 text-center max-w-xl mx-auto space-y-4">
                <History className="h-12 w-12 text-red-500 mx-auto" />
                <h4 className="text-lg font-bold text-white">Belum Ada Riwayat Nonton</h4>
                <p className="text-sm text-neutral-400">
                  Anda belum pernah memutar film apapun. Pilih salah satu film, tonton dan streaming di pemutar player canggih kami untuk merekam jejak di sini.
                </p>
                <button
                  onClick={() => setActiveTab('home')}
                  className="bg-red-600 hover:bg-red-500 text-white text-xs font-bold py-3 px-6 rounded-xl cursor-pointer shadow-lg shadow-red-600/10"
                >
                  Tonton Sekarang
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-6">
                {watchHistory.map((movie) => (
                  <MovieCard
                    key={movie.url}
                    movie={movie}
                    onSelectMovie={setSelectedMovie}
                    onToggleWatchlist={handleToggleWatchlist}
                    isFav={isInWatchlist(movie.url)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* Modern, dark footer branding */}
      <Footer />

      {/* IMMERSIVE PLAYER MODAL */}
      {selectedMovie && (
        <MovieDetailModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          onToggleWatchlist={handleToggleWatchlist}
          isInWatchlist={isInWatchlist}
          allMovies={[...trendingMovies, ...homeMovies]}
          onSelectRelatedMovie={(m) => {
            setSelectedMovie(m);
          }}
          onAddToHistory={handleAddToHistory}
        />
      )}

      {/* Floating Scroll to Top button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 bg-red-600 hover:bg-red-500 text-white p-3.5 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all cursor-pointer"
          title="Kembali ke Atas"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}

    </div>
  );
}
