import React, { useState, useEffect } from 'react';
import { Play, Bookmark, Star, ChevronLeft, ChevronRight, Calendar, Clock, BadgeCheck } from 'lucide-react';
import { Movie } from '../types';

interface HeroSliderProps {
  movies: Movie[];
  onSelectMovie: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  isInWatchlist: (url: string) => boolean;
}

// Fallback high-res backdrops for popular movies to ensure premium visual design
const HERO_BACKDROPS: Record<string, string> = {
  "Iron Man (2008)": "https://images.unsplash.com/photo-1608889174637-3c44f6326f1a?auto=format&fit=crop&w=1600&q=80",
  "Katainaka no Ossan, Kensei ni Naru Season 2 (2026)": "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1600&q=80",
  "Iron Shoulder (2025)": "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1600&q=80",
  "Black Box (Flight 298) (2026)": "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1600&q=80",
  "Raptor Attack (2026)": "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1600&q=80"
};

const DEFAULT_SLIDES = [
  {
    title: "Iron Man (2008)",
    url: "https://romelaantiquelighting.com/iron-man-2008/",
    image: "https://romelaantiquelighting.com/wp-content/uploads/2024/03/78lPtwv72eTNqFW9COBYI0dWDJa-170x255.webp",
    backdrop: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1600&q=80",
    synopsis: "Tony Stark, industrialis militer jenius, menciptakan baju tempur super berteknologi tinggi untuk membebaskan dirinya dari penculikan. Sekembalinya ke rumah, ia berjanji melindungi dunia sebagai Iron Man.",
    rating: "8.8",
    year: "2008",
    duration: "2h 6m",
    genre: "Action, Sci-Fi, MCU"
  },
  {
    title: "Katainaka no Ossan, Kensei ni Naru S2",
    url: "https://romelaantiquelighting.com/tv/katainaka-no-ossan-kensei-ni-naru-season-2-2026/",
    image: "https://romelaantiquelighting.com/wp-content/uploads/2026/07/katainaka-no-ossan-season-2-2026-170x255.webp",
    backdrop: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1600&q=80",
    synopsis: "Kisah lanjutan Beryl Gardenant, pendekar pedang veteran paruh baya asal desa terpencil yang mendadak dipanggil ke ibu kota untuk melatih ksatria kerajaan. Menghadapi tantangan konspirasi istana yang menegangkan.",
    rating: "8.9",
    year: "2026",
    duration: "Airing",
    genre: "Anime, Action, Fantasy"
  },
  {
    title: "Iron Shoulder (2025)",
    url: "https://romelaantiquelighting.com/iron-shoulder-2025/",
    image: "https://romelaantiquelighting.com/wp-content/uploads/2026/07/v_190806413_m_601_m2_260_360-170x255.webp",
    backdrop: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1600&q=80",
    synopsis: "Seorang petarung jalanan legendaris bertekad kembali ke ring demi kehormatan sang mentor dan untuk menyelamatkan sasana tinju warisan keluarganya. Aksi baku hantam epik penuh emosi.",
    rating: "8.2",
    year: "2025",
    duration: "1h 54m",
    genre: "Action, Drama, Sport"
  }
];

export default function HeroSlider({ movies, onSelectMovie, onToggleWatchlist, isInWatchlist }: HeroSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Dynamic slides generated from incoming movies + high quality backdrops
  const slides = React.useMemo(() => {
    if (!movies || movies.length === 0) {
      return DEFAULT_SLIDES;
    }
    const topMovies = movies.slice(0, 4);
    return topMovies.map((movie, idx) => {
      // Find matching custom backdrop or assign a cool dark aesthetic background
      const titleClean = movie.title.split(' (')[0];
      const backdrop = HERO_BACKDROPS[movie.title] || HERO_BACKDROPS[titleClean] || [
        "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1600&q=80",
        "https://images.unsplash.com/photo-1505686994434-e3cc5abf1330?auto=format&fit=crop&w=1600&q=80"
      ][idx % 4];

      return {
        title: movie.title,
        url: movie.url,
        image: movie.image,
        backdrop,
        synopsis: movie.title.includes("Katainaka") 
          ? "Beryl Gardenant, pendekar pedang veteran paruh baya dipanggil ke ibu kota untuk memimpin ordo ksatria. Kisah fantasi yang dipenuhi aksi pedang memukau dan pengembangan karakter yang luar biasa."
          : movie.title.includes("Iron")
          ? "Petualangan aksi fiksi ilmiah fenomenal yang penuh dengan kecanggihan baju lapis baja, pertarungan musuh besar, serta komitmen menjaga keadilan dunia."
          : "Tonton streaming movie seru berkualitas HD subtitle Indonesia di Veromove secara gratis tanpa iklan mengganggu dengan kecepatan streaming tinggi.",
        rating: (8.0 + (idx * 0.3) % 1.8).toFixed(1),
        year: movie.year || movie.title.match(/\((\d{4})\)/)?.[1] || "2026",
        duration: movie.title.includes("tv") || movie.url.includes("/tv/") ? "Series" : "1h 55m",
        genre: movie.genre || "Action, Adventure, Sci-Fi"
      };
    });
  }, [movies]);

  // Auto scroll
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const currentSlide = slides[currentIndex];
  if (!currentSlide) return null;

  const currentMovieObj: Movie = {
    title: currentSlide.title,
    url: currentSlide.url,
    image: currentSlide.image,
    year: currentSlide.year,
    genre: currentSlide.genre
  };

  const isFav = isInWatchlist(currentSlide.url);

  return (
    <div className="relative h-[65vh] md:h-[80vh] w-full overflow-hidden bg-neutral-950">
      
      {/* Background Slides */}
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-all duration-1000 ease-out transform ${
            index === currentIndex 
              ? 'opacity-100 scale-100 z-10' 
              : 'opacity-0 scale-105 pointer-events-none'
          }`}
        >
          {/* Backdrop Image */}
          <div className="absolute inset-0 bg-neutral-950">
            <img
              src={slide.backdrop}
              alt={slide.title}
              className="h-full w-full object-cover object-top opacity-55"
              loading="eager"
            />
          </div>

          {/* Gradients to blend into page */}
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/70 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-black/50 z-10" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-neutral-950/90 z-10" />
        </div>
      ))}

      {/* Slide Navigation Buttons */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-neutral-900/60 hover:bg-red-600 hover:scale-110 p-2.5 rounded-full text-white backdrop-blur-md transition-all duration-200"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-neutral-900/60 hover:bg-red-600 hover:scale-110 p-2.5 rounded-full text-white backdrop-blur-md transition-all duration-200"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Movie Info Overlay */}
      <div className="absolute bottom-0 left-0 w-full z-20 pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-4 md:space-y-5">
            
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2 text-xs md:text-sm font-semibold">
              <span className="flex items-center gap-1 text-red-500 bg-red-500/10 px-2.5 py-1 rounded-full border border-red-500/20">
                <BadgeCheck className="h-3.5 w-3.5" /> Trending #{(currentIndex + 1)}
              </span>
              <span className="flex items-center gap-1 text-yellow-500 bg-yellow-500/10 px-2.5 py-1 rounded-full border border-yellow-500/20">
                <Star className="h-3.5 w-3.5 fill-current" /> {currentSlide.rating}
              </span>
              <span className="flex items-center gap-1 text-neutral-300 bg-neutral-800/80 px-2.5 py-1 rounded-full">
                <Calendar className="h-3.5 w-3.5" /> {currentSlide.year}
              </span>
              <span className="flex items-center gap-1 text-neutral-300 bg-neutral-800/80 px-2.5 py-1 rounded-full">
                <Clock className="h-3.5 w-3.5" /> {currentSlide.duration}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight drop-shadow-md tracking-tight">
              {currentSlide.title}
            </h1>

            {/* Synopsis */}
            <p className="text-sm md:text-base text-neutral-300 line-clamp-3 leading-relaxed drop-shadow">
              {currentSlide.synopsis}
            </p>

            {/* Genre tags */}
            <div className="flex flex-wrap gap-2 pt-1">
              {currentSlide.genre.split(', ').map((g) => (
                <span key={g} className="text-xs bg-neutral-900 border border-neutral-800 text-neutral-400 px-3 py-1 rounded-lg">
                  {g}
                </span>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-3">
              <button
                onClick={() => onSelectMovie(currentMovieObj)}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-extrabold px-6 py-3.5 rounded-xl shadow-lg shadow-red-600/30 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer text-sm sm:text-base"
              >
                <Play className="h-5 w-5 fill-current" />
                Tonton Sekarang
              </button>

              <button
                onClick={() => onToggleWatchlist(currentMovieObj)}
                className={`flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm sm:text-base font-semibold border transition-all duration-200 ${
                  isFav
                    ? 'bg-neutral-800 border-red-500 text-red-500'
                    : 'bg-neutral-900/60 border-neutral-800 text-white hover:bg-neutral-800 hover:border-neutral-700'
                }`}
              >
                <Bookmark className={`h-5 w-5 ${isFav ? 'fill-current' : ''}`} />
                {isFav ? 'Hapus Watchlist' : 'Tambah Watchlist'}
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Progress indicators */}
      <div className="absolute bottom-4 right-8 z-20 hidden md:flex items-center space-x-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index === currentIndex ? 'w-8 bg-red-600' : 'w-2 bg-neutral-600 hover:bg-neutral-400'
            }`}
          />
        ))}
      </div>
      
    </div>
  );
}
