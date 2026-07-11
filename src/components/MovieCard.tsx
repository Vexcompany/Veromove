import React from 'react';
import { Play, Star, Bookmark, Calendar } from 'lucide-react';
import { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
  onSelectMovie: (movie: Movie) => void;
  onToggleWatchlist?: (movie: Movie) => void;
  isFav?: boolean;
}

export default function MovieCard({ movie, onSelectMovie, onToggleWatchlist, isFav = false }: MovieCardProps) {
  // Extract year from title if not directly provided
  const titleClean = movie.title.replace(/\s*\(\d{4}\)$/, '');
  const yearMatch = movie.title.match(/\((\d{4})\)/);
  const year = movie.year || (yearMatch ? yearMatch[1] : '2026');

  // Handle image error fallbacks nicely
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=400&h=600&q=80';
  };

  return (
    <div className="group relative bg-neutral-900 rounded-xl overflow-hidden shadow-md border border-neutral-800/40 hover:border-red-500/40 hover:shadow-lg hover:shadow-red-600/5 transition-all duration-300 flex flex-col h-full">
      
      {/* Poster Image Area */}
      <div className="relative aspect-[2/3] overflow-hidden bg-neutral-950 cursor-pointer" onClick={() => onSelectMovie(movie)}>
        <img
          src={movie.image}
          alt={movie.title}
          onError={handleImageError}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Hover Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
          <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 flex justify-center pb-8">
            <div className="bg-red-600 p-3 rounded-full text-white shadow-xl shadow-red-600/40 scale-90 group-hover:scale-100 transition-transform hover:bg-red-500">
              <Play className="h-6 w-6 fill-current" />
            </div>
          </div>
        </div>

        {/* Year Badge (Floating) */}
        <div className="absolute top-2 left-2 z-10 flex items-center gap-1 bg-black/75 backdrop-blur-md text-neutral-200 text-[11px] font-bold px-2 py-0.5 rounded-lg border border-neutral-800/60">
          <Calendar className="h-3 w-3 text-red-500" /> {year}
        </div>

        {/* Bookmark Button (Floating) */}
        {onToggleWatchlist && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchlist(movie);
            }}
            className="absolute top-2 right-2 z-10 bg-black/65 hover:bg-neutral-800 backdrop-blur-md p-1.5 rounded-lg text-neutral-300 hover:text-red-500 transition-all duration-200 border border-neutral-800/40"
          >
            <Bookmark className={`h-4 w-4 ${isFav ? 'text-red-500 fill-current' : ''}`} />
          </button>
        )}

        {/* Series Badge if TV */}
        {(movie.url.includes('/tv/') || movie.title.toLowerCase().includes('season')) && (
          <div className="absolute bottom-2 left-2 z-10 bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wide">
            Series
          </div>
        )}
      </div>

      {/* Info Area */}
      <div className="p-3 flex flex-col flex-1 justify-between gap-1">
        <div>
          <h3 
            onClick={() => onSelectMovie(movie)}
            className="text-sm font-bold text-white line-clamp-1 group-hover:text-red-400 cursor-pointer transition-colors duration-200"
            title={movie.title}
          >
            {titleClean}
          </h3>
          <p className="text-[11px] text-neutral-400 line-clamp-1 mt-0.5">
            {movie.genre || 'Action, Drama, Sci-Fi'}
          </p>
        </div>

        {/* Rating and Meta */}
        <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-neutral-800/60">
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 text-yellow-500 fill-current" />
            <span className="text-[11px] font-extrabold text-neutral-200">
              {(7.5 + (movie.title.length % 15) * 0.1).toFixed(1)}
            </span>
          </div>
          <span className="text-[10px] text-neutral-500 uppercase font-bold font-mono">
            Full HD
          </span>
        </div>
      </div>
      
    </div>
  );
}
