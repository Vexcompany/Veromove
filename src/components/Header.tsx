import React, { useState, useEffect, useRef } from 'react';
import { Film, Search, Bookmark, History, Menu, X, Play, Sparkles } from 'lucide-react';
import { Movie } from '../types';

interface HeaderProps {
  activeTab: 'home' | 'trending' | 'watchlist' | 'history' | 'search';
  setActiveTab: (tab: 'home' | 'trending' | 'watchlist' | 'history' | 'search') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  handleSearchSubmit: (e: React.FormEvent) => void;
  watchlistCount: number;
  historyCount: number;
  onSelectMovie: (movie: Movie) => void;
  allMovies: Movie[]; // for search suggestions
}

export default function Header({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  handleSearchSubmit,
  watchlistCount,
  historyCount,
  onSelectMovie,
  allMovies,
}: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<Movie[]>([]);
  const [scrolled, setScrolled] = useState(false);
  const suggestionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Filter suggestions
  useEffect(() => {
    if (searchQuery.trim().length >= 2) {
      const filtered = allMovies
        .filter((movie) =>
          movie.title.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5); // limit to 5 suggestions
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  }, [searchQuery, allMovies]);

  // Click outside suggestions
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSuggestionClick = (movie: Movie) => {
    onSelectMovie(movie);
    setShowSuggestions(false);
    setSearchQuery('');
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-neutral-950/95 backdrop-blur-md border-b border-neutral-800/60 shadow-lg py-3'
          : 'bg-gradient-to-b from-black/80 via-black/40 to-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          
          {/* Logo */}
          <div 
            onClick={() => { setActiveTab('home'); setSearchQuery(''); }}
            className="flex items-center space-x-2 cursor-pointer group"
          >
            <div className="bg-red-600 p-2 rounded-xl text-white shadow-lg shadow-red-600/20 group-hover:bg-red-500 transition-colors duration-300">
              <Film className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-wider bg-gradient-to-r from-white via-neutral-100 to-red-500 bg-clip-text text-transparent">
                VERO<span className="text-red-500 font-extrabold">MOVE</span>
              </span>
              <div className="text-[9px] text-neutral-400 -mt-1 tracking-widest uppercase font-semibold flex items-center gap-0.5">
                <Sparkles className="h-2.5 w-2.5 text-red-500" /> Cinema Streaming
              </div>
            </div>
          </div>

          {/* Navigation Links - Desktop */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {[
              { id: 'home', label: 'Beranda' },
              { id: 'trending', label: 'Trending' },
              { id: 'watchlist', label: 'Watchlist', icon: Bookmark, badge: watchlistCount },
              { id: 'history', label: 'Riwayat', icon: History, badge: historyCount },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    if (tab.id !== 'search') setSearchQuery('');
                  }}
                  className={`relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 hover:bg-neutral-800/50 ${
                    isActive
                      ? 'text-white bg-red-600/10 border-b-2 border-red-500 rounded-b-none font-bold'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  {Icon && <Icon className={`h-4 w-4 ${isActive ? 'text-red-500' : 'text-neutral-400'}`} />}
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full scale-90 border border-neutral-900 shadow">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Search Form */}
          <div className="flex-1 max-w-md relative" ref={suggestionRef}>
            <form onSubmit={handleSearchSubmit} className="relative group">
              <input
                type="text"
                placeholder="Cari film favoritmu..."
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                className="w-full bg-neutral-900/90 text-white placeholder-neutral-400 pl-10 pr-4 py-2 rounded-full text-sm border border-neutral-800/80 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-300 group-hover:border-neutral-700/80"
              />
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-neutral-400 group-hover:text-neutral-300 transition-colors duration-200" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-2 text-neutral-400 hover:text-white text-xs px-1.5 py-0.5 bg-neutral-800 rounded"
                >
                  Reset
                </button>
              )}
            </form>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-neutral-950/95 border border-neutral-800 rounded-xl overflow-hidden shadow-2xl backdrop-blur-xl z-50">
                <div className="px-3 py-2 border-b border-neutral-800 text-xs text-neutral-400 font-medium bg-neutral-900/40">
                  Rekomendasi Pencarian
                </div>
                <div className="divide-y divide-neutral-900">
                  {suggestions.map((movie) => (
                    <div
                      key={movie.url}
                      onClick={() => handleSuggestionClick(movie)}
                      className="flex items-center gap-3 p-2.5 hover:bg-neutral-900 cursor-pointer transition-all duration-150 group"
                    >
                      <img
                        src={movie.image}
                        alt={movie.title}
                        className="w-9 h-12 object-cover rounded-md shadow-sm border border-neutral-800 group-hover:scale-105 transition-transform"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=100&h=150&q=80';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-white truncate group-hover:text-red-400 transition-colors duration-150">
                          {movie.title}
                        </div>
                        <div className="text-xs text-neutral-400 flex items-center gap-2 mt-0.5">
                          <span className="bg-neutral-800 text-neutral-300 px-1.5 py-0.2 rounded text-[10px]">
                            {movie.year || '2026'}
                          </span>
                          <span className="truncate">{movie.genre || 'Action, Drama'}</span>
                        </div>
                      </div>
                      <Play className="h-4 w-4 text-neutral-500 group-hover:text-red-500 transition-colors" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Hamburger Menu - Mobile */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-neutral-300 hover:text-white p-2 rounded-lg bg-neutral-900/50 border border-neutral-800"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-neutral-950 border-b border-neutral-800 shadow-2xl py-4 px-4 flex flex-col space-y-2 animate-in slide-in-from-top-4 duration-200">
          {[
            { id: 'home', label: 'Beranda' },
            { id: 'trending', label: 'Trending Movies' },
            { id: 'watchlist', label: 'Watchlist Saya', icon: Bookmark, badge: watchlistCount },
            { id: 'history', label: 'Riwayat Nonton', icon: History, badge: historyCount },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setSearchQuery('');
                  setIsMobileMenuOpen(false);
                }}
                className={`flex items-center justify-between p-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-white bg-red-600/20 font-bold border-l-4 border-red-500'
                    : 'text-neutral-300 hover:bg-neutral-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  {Icon && <Icon className="h-4 w-4 text-red-500" />}
                  <span>{tab.label}</span>
                </div>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
