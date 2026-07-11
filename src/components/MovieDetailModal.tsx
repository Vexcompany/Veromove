import { useState, useEffect, useRef } from 'react';
import { X, Star, Bookmark, Calendar, Film, MessageSquare, Clock, User, Share2, Sparkles, Send } from 'lucide-react';
import { Movie, MovieDetail, Comment } from '../types';
import { getMovieDetail, getMovieStream } from '../utils/api';
import { getMockComments } from '../utils/mockData';
import CustomPlayer from './CustomPlayer';

interface MovieDetailModalProps {
  movie: Movie;
  onClose: () => void;
  onToggleWatchlist: (movie: Movie) => void;
  isInWatchlist: (url: string) => boolean;
  onSelectRelatedMovie: (movie: Movie) => void;
  allMovies: Movie[]; // for related movies list
  onAddToHistory: (movie: Movie) => void;
}

export default function MovieDetailModal({
  movie,
  onClose,
  onToggleWatchlist,
  isInWatchlist,
  onSelectRelatedMovie,
  allMovies,
  onAddToHistory,
}: MovieDetailModalProps) {
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<MovieDetail | null>(null);
  const [streamServers, setServers] = useState<{ provider: string; url: string; quality?: string }[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [cinemaLightDimmed, setCinemaLightDimmed] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // New review form states
  const [newAuthor, setNewAuthor] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newRating, setNewRating] = useState(5);

  const modalRef = useRef<HTMLDivElement>(null);

  // Fetch detail and streams when movie url changes
  useEffect(() => {
    let active = true;
    async function loadMovieData() {
      setLoading(true);
      try {
        // Add to recent watch history
        onAddToHistory(movie);

        // Fetch detail, stream, and load mock comments
        const [detailRes, streamRes] = await Promise.all([
          getMovieDetail(movie.url),
          getMovieStream(movie.url, movie.title)
        ]);

        if (active) {
          setDetail(detailRes.detail);
          setServers(streamRes.servers);
          setComments(getMockComments(movie.title));
          setLoading(false);
        }
      } catch (err) {
        console.error("Error loading movie data in modal:", err);
        if (active) {
          setLoading(false);
        }
      }
    }

    loadMovieData();
    // Scroll modal content back to top
    if (modalRef.current) {
      modalRef.current.scrollTop = 0;
    }

    return () => {
      active = false;
    };
  }, [movie, onAddToHistory]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthor.trim() || !newContent.trim()) return;

    const addedComment: Comment = {
      id: Date.now().toString(),
      author: newAuthor,
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 500000)}?auto=format&fit=crop&w=100&h=100&q=80`,
      content: newContent,
      timestamp: "Baru saja",
      rating: newRating,
    };

    setComments([addedComment, ...comments]);
    setNewAuthor('');
    setNewContent('');
    setNewRating(5);
  };

  // Find related movies by sharing similar titles or matching genres
  const relatedMovies = allMovies
    .filter((m) => m.url !== movie.url)
    .slice(0, 4);

  const isFavorite = isInWatchlist(movie.url);

  return (
    <div className={`fixed inset-0 z-50 overflow-y-auto transition-all duration-300 ${
      cinemaLightDimmed ? 'bg-black/99' : 'bg-black/85 backdrop-blur-md'
    }`}>
      
      {/* Dimmer backdrop indicator */}
      {cinemaLightDimmed && (
        <div className="fixed inset-0 z-10 bg-black/95 pointer-events-none transition-opacity duration-500" />
      )}

      {/* Main Scrollable Modal Container */}
      <div 
        ref={modalRef}
        className="min-h-screen px-4 md:px-10 py-6 flex items-center justify-center relative z-20"
      >
        <div className="w-full max-w-5xl bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl transition-all relative">
          
          {/* Top Modal Navigation / Bar */}
          <div className="absolute top-4 right-4 z-40 flex items-center gap-2">
            <button
              onClick={handleShare}
              className="bg-neutral-900/80 hover:bg-neutral-800 backdrop-blur-md p-2 rounded-full text-white transition-all duration-200 border border-neutral-800/80"
              title="Bagikan Film"
            >
              <Share2 className="h-5 w-5" />
            </button>
            <button
              onClick={onClose}
              className="bg-neutral-900/80 hover:bg-red-600 backdrop-blur-md p-2 rounded-full text-white transition-all duration-300 border border-neutral-800/80"
              title="Tutup Modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Copy Share Toast */}
          {isCopied && (
            <div className="absolute top-16 right-4 z-50 bg-green-600 text-white font-bold text-xs px-4 py-2 rounded-lg shadow-lg">
              Tautan Berhasil Disalin!
            </div>
          )}

          {/* Loading Skeletal state */}
          {loading ? (
            <div className="p-8 space-y-6 animate-pulse">
              <div className="h-[40vh] bg-neutral-900 rounded-2xl w-full"></div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                  <div className="h-8 bg-neutral-900 rounded w-2/3"></div>
                  <div className="h-4 bg-neutral-900 rounded w-1/4"></div>
                  <div className="h-20 bg-neutral-900 rounded w-full"></div>
                </div>
                <div className="bg-neutral-900 rounded-2xl h-48 w-full"></div>
              </div>
            </div>
          ) : (
            detail && (
              <div className="pb-12">
                
                {/* 1. Cinematic Player Banner */}
                <div className="p-4 md:p-6 bg-neutral-900/40 border-b border-neutral-900">
                  <CustomPlayer
                    movieTitle={detail.title}
                    servers={streamServers}
                    isFallback={streamServers.length <= 4} // checks if we had to add backups
                    cinemaLightDimmed={cinemaLightDimmed}
                    onCinemaLightToggle={setCinemaLightDimmed}
                  />
                </div>

                {/* 2. Movie Information Board */}
                <div className="px-4 md:px-8 pt-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
                  
                  {/* Left columns: Poster & Details */}
                  <div className="lg:col-span-2 space-y-6">
                    
                    {/* Header */}
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                        <span className="flex items-center gap-1 text-yellow-500 bg-yellow-500/10 px-2.5 py-1 rounded-full border border-yellow-500/20">
                          <Star className="h-3.5 w-3.5 fill-current" /> {detail.rating} Rating
                        </span>
                        <span className="flex items-center gap-1 text-neutral-300 bg-neutral-900 px-2.5 py-1 rounded-full border border-neutral-800">
                          <Calendar className="h-3.5 w-3.5" /> {detail.year}
                        </span>
                        {detail.duration && (
                          <span className="flex items-center gap-1 text-neutral-300 bg-neutral-900 px-2.5 py-1 rounded-full border border-neutral-800">
                            <Clock className="h-3.5 w-3.5" /> {detail.duration}
                          </span>
                        )}
                        <span className="text-red-500 bg-red-500/10 px-2.5 py-1 rounded-full border border-red-500/20 uppercase tracking-widest text-[10px]">
                          Veromove Stream
                        </span>
                      </div>
                      
                      <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                        {detail.title}
                      </h2>
                    </div>

                    {/* Synopsis */}
                    <div className="bg-neutral-900/35 border border-neutral-900 p-5 rounded-2xl space-y-2">
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <Film className="h-4 w-4 text-red-500" /> SINOPSIS FILM
                      </h4>
                      <p className="text-sm text-neutral-300 leading-relaxed">
                        {detail.synopsis}
                      </p>
                    </div>

                    {/* Metadata Specs (Cast, Director, etc) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div className="bg-neutral-900/50 p-4 rounded-xl border border-neutral-900">
                        <p className="text-neutral-500 font-bold text-xs uppercase tracking-wider">Sutradara</p>
                        <p className="text-white font-semibold mt-1">{detail.director || 'Sutradara Independen'}</p>
                      </div>
                      <div className="bg-neutral-900/50 p-4 rounded-xl border border-neutral-900">
                        <p className="text-neutral-500 font-bold text-xs uppercase tracking-wider">Genre Utama</p>
                        <p className="text-white font-semibold mt-1">{detail.genre || 'Action, Drama'}</p>
                      </div>
                      <div className="bg-neutral-900/50 p-4 rounded-xl border border-neutral-900 sm:col-span-2">
                        <p className="text-neutral-500 font-bold text-xs uppercase tracking-wider">Aktor / Bintang Film</p>
                        <p className="text-white font-semibold mt-1">{detail.cast || 'Bintang Veromove Premium'}</p>
                      </div>
                    </div>

                    {/* Interactive Comments & Review Board */}
                    <div className="border-t border-neutral-900 pt-6 space-y-6">
                      <h4 className="text-base font-extrabold text-white flex items-center gap-2 uppercase tracking-wide">
                        <MessageSquare className="h-5 w-5 text-red-500" />
                        ULASAN PENGGUNA ({comments.length})
                      </h4>

                      {/* Write Review Form */}
                      <form onSubmit={handleAddReview} className="bg-neutral-900/50 border border-neutral-800/80 p-5 rounded-2xl space-y-4">
                        <p className="text-xs font-bold text-red-400 flex items-center gap-1.5 uppercase">
                          <Sparkles className="h-3.5 w-3.5 text-yellow-500 fill-current" />
                          Tulis Review Kamu & Beri Rating!
                        </p>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-neutral-400 mb-1">Nama Panggilan</label>
                            <input
                              type="text"
                              required
                              placeholder="Contoh: Budi Santoso"
                              value={newAuthor}
                              onChange={(e) => setNewAuthor(e.target.value)}
                              className="w-full bg-neutral-950 text-white placeholder-neutral-500 text-sm p-3 rounded-xl border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-red-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-neutral-400 mb-1">Rating Bintang</label>
                            <div className="flex items-center gap-1.5 mt-2">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  type="button"
                                  key={star}
                                  onClick={() => setNewRating(star)}
                                  className="focus:outline-none"
                                >
                                  <Star className={`h-6 w-6 transition-colors ${
                                    star <= newRating ? 'text-yellow-500 fill-current' : 'text-neutral-700'
                                  }`} />
                                </button>
                              ))}
                              <span className="text-xs font-bold text-neutral-300 ml-2">({newRating}/5 Bintang)</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-neutral-400 mb-1">Review Anda</label>
                          <textarea
                            required
                            rows={3}
                            placeholder="Tulis pendapatmu tentang film ini..."
                            value={newContent}
                            onChange={(e) => setNewContent(e.target.value)}
                            className="w-full bg-neutral-950 text-white placeholder-neutral-500 text-sm p-3 rounded-xl border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-red-500 resize-none"
                          ></textarea>
                        </div>

                        <button
                          type="submit"
                          className="w-full sm:w-auto bg-red-600 hover:bg-red-500 text-white text-xs font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-red-600/10 cursor-pointer"
                        >
                          <Send className="h-3.5 w-3.5" /> Kirim Ulasan
                        </button>
                      </form>

                      {/* Comment Lists */}
                      <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                        {comments.length === 0 ? (
                          <p className="text-sm text-neutral-500 italic">Belum ada ulasan untuk film ini. Jadilah yang pertama memberikan ulasan!</p>
                        ) : (
                          comments.map((comment) => (
                            <div key={comment.id} className="bg-neutral-900/30 border border-neutral-900 p-4 rounded-2xl flex gap-4">
                              <div className="h-10 w-10 rounded-full bg-neutral-800 overflow-hidden flex-shrink-0 border border-neutral-700 flex items-center justify-center">
                                {comment.avatar ? (
                                  <img src={comment.avatar} alt={comment.author} className="h-full w-full object-cover" />
                                ) : (
                                  <User className="h-5 w-5 text-neutral-400" />
                                )}
                              </div>
                              <div className="flex-1 space-y-1.5">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <span className="text-sm font-bold text-white">{comment.author}</span>
                                  <div className="flex items-center gap-1 text-[11px] text-neutral-500">
                                    <span>{comment.timestamp}</span>
                                    <span>•</span>
                                    <div className="flex items-center text-yellow-500">
                                      <Star className="h-3 w-3 fill-current" />
                                      <span className="font-extrabold ml-0.5">{comment.rating}</span>
                                    </div>
                                  </div>
                                </div>
                                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                                  {comment.content}
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                  </div>

                  {/* Right column: Poster Cover, Related Movies & Sidebar items */}
                  <div className="space-y-6">
                    
                    {/* Poster Cover Banner card */}
                    <div className="bg-neutral-900/60 p-4 rounded-3xl border border-neutral-800/80 space-y-4">
                      <div className="aspect-[2/3] rounded-2xl overflow-hidden bg-neutral-950 shadow-md">
                        <img
                          src={detail.image}
                          alt={detail.title}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=400&h=600&q=80';
                          }}
                        />
                      </div>

                      {/* Action Bookmark inside detail modal */}
                      <button
                        onClick={() => onToggleWatchlist(movie)}
                        className={`w-full py-3.5 px-4 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer ${
                          isFavorite
                            ? 'bg-neutral-800 border border-red-500 text-red-500'
                            : 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/10'
                        }`}
                      >
                        <Bookmark className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
                        {isFavorite ? 'Hapus dari Watchlist' : 'Tambah ke Watchlist'}
                      </button>
                    </div>

                    {/* Related Recommendations Box */}
                    <div className="bg-neutral-900/40 border border-neutral-900 p-5 rounded-3xl space-y-4">
                      <h4 className="text-xs font-bold text-white tracking-widest uppercase border-b border-neutral-900 pb-2 flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-red-500" /> FILM REKOMENDASI
                      </h4>
                      
                      <div className="space-y-3">
                        {relatedMovies.length === 0 ? (
                          <p className="text-xs text-neutral-500">Belum ada rekomendasi terkait.</p>
                        ) : (
                          relatedMovies.map((relatedMovie) => (
                            <div
                              key={relatedMovie.url}
                              onClick={() => onSelectRelatedMovie(relatedMovie)}
                              className="flex gap-3 p-2 rounded-xl hover:bg-neutral-900/60 cursor-pointer group transition-colors"
                            >
                              <div className="w-12 h-16 rounded-lg overflow-hidden bg-neutral-950 flex-shrink-0 border border-neutral-800">
                                <img
                                  src={relatedMovie.image}
                                  alt={relatedMovie.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=100&h=150&q=80';
                                  }}
                                />
                              </div>
                              <div className="flex-1 min-w-0 flex flex-col justify-center">
                                <h5 className="text-xs font-bold text-white truncate group-hover:text-red-400 transition-colors">
                                  {relatedMovie.title.replace(/\s*\(\d{4}\)$/, '')}
                                </h5>
                                <div className="text-[10px] text-neutral-500 mt-1 flex items-center gap-1.5">
                                  <span className="bg-neutral-800 text-neutral-300 px-1 py-0.2 rounded font-mono text-[9px]">
                                    {relatedMovie.year || '2025'}
                                  </span>
                                  <span className="truncate">{relatedMovie.genre || 'Action, Drama'}</span>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                  </div>

                </div>

              </div>
            )
          )}

        </div>
      </div>

    </div>
  );
}
