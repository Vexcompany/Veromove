import { useState, useEffect } from 'react';
import { RotateCcw, Volume2, VolumeX, Maximize2, Minimize2, Settings, Subtitles, AlertTriangle, ShieldCheck, Server, Sparkles, Tv } from 'lucide-react';
import { StreamServer } from '../types';

interface CustomPlayerProps {
  movieTitle: string;
  servers: StreamServer[];
  isFallback: boolean;
  onCinemaLightToggle: (isDimmed: boolean) => void;
  cinemaLightDimmed: boolean;
}

export default function CustomPlayer({
  movieTitle,
  servers,
  isFallback,
  onCinemaLightToggle,
  cinemaLightDimmed,
}: CustomPlayerProps) {
  const [activeServerIdx, setActiveServerIdx] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [quality, setQuality] = useState('1080p');
  const [subtitle, setSubtitle] = useState('Indo Sub');
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // When servers change, reset state
  useEffect(() => {
    setActiveServerIdx(0);
    setErrorMessage(null);
    triggerLoadAnimation();
  }, [servers, movieTitle]);

  const triggerLoadAnimation = () => {
    setIsLoading(true);
    setLoadProgress(0);
    const interval = setInterval(() => {
      setLoadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsLoading(false);
          return 100;
        }
        // Random incremental steps
        const step = Math.floor(Math.random() * 20) + 10;
        return Math.min(prev + step, 100);
      });
    }, 150);
  };

  const handleServerChange = (index: number) => {
    setActiveServerIdx(index);
    setErrorMessage(null);
    triggerLoadAnimation();
  };

  const currentServer = servers[activeServerIdx] || { provider: 'Server Cadangan', url: 'https://www.youtube.com/embed/dQw4w9WgXcQ' };

  // Parse iframes or display responsive embed
  return (
    <div className={`w-full transition-all duration-500 ease-in-out ${isTheaterMode ? 'max-w-none' : 'max-w-5xl mx-auto'}`}>
      
      {/* Player Frame Container */}
      <div className="relative bg-black rounded-2xl overflow-hidden shadow-2xl border border-neutral-800 group shadow-red-950/10">
        
        {/* Aspect Ratio Screen Wrapper */}
        <div className="relative aspect-video w-full bg-neutral-950">
          
          {/* Loading / Buffering Overlay */}
          {isLoading && (
            <div className="absolute inset-0 z-40 bg-neutral-950 flex flex-col items-center justify-center text-white">
              <div className="relative">
                {/* Circular pulsing loading */}
                <div className="h-16 w-16 rounded-full border-4 border-neutral-800 border-t-red-600 animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-xs font-mono font-bold text-red-500">
                  {loadProgress}%
                </div>
              </div>
              <p className="mt-4 text-sm font-semibold tracking-wide flex items-center gap-1.5 animate-pulse">
                <Tv className="h-4 w-4 text-red-500" />
                Menghubungkan ke <span className="text-red-500 font-bold">{currentServer.provider}</span>...
              </p>
              <p className="text-xs text-neutral-500 mt-1">Mengunduh subtitle dan enkripsi streaming</p>
            </div>
          )}

          {/* Actual Video Frame (Iframe) */}
          {!isLoading && (
            <iframe
              src={currentServer.url}
              title={`Streaming: ${movieTitle}`}
              className="absolute inset-0 h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              onError={() => {
                setErrorMessage("Gagal memuat player dari server ini. Silakan coba ganti server lainnya di bawah.");
              }}
            ></iframe>
          )}

          {/* Error Message Panel */}
          {errorMessage && (
            <div className="absolute inset-0 z-30 bg-neutral-900/95 flex flex-col items-center justify-center p-6 text-center text-white">
              <AlertTriangle className="h-12 w-12 text-red-500 mb-3 animate-bounce" />
              <h4 className="text-lg font-bold">Koneksi Server Gagal</h4>
              <p className="text-sm text-neutral-400 max-w-md mt-1 mb-4">
                {errorMessage}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={triggerLoadAnimation}
                  className="bg-neutral-800 hover:bg-neutral-700 text-sm font-semibold px-4 py-2 rounded-lg flex items-center gap-1"
                >
                  <RotateCcw className="h-4 w-4" /> Coba Lagi
                </button>
                <button
                  onClick={() => handleServerChange((activeServerIdx + 1) % servers.length)}
                  className="bg-red-600 hover:bg-red-500 text-sm font-semibold px-4 py-2 rounded-lg"
                >
                  Ganti Server
                </button>
              </div>
            </div>
          )}

          {/* Quality, Subs & Server HUD Overlay (Invisible on idle, displays on hover) */}
          <div className="absolute top-3 right-3 z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center gap-2">
            <span className="bg-black/80 backdrop-blur-md border border-neutral-800 text-[11px] font-black text-red-400 px-2.5 py-1 rounded-full flex items-center gap-1">
              <Sparkles className="h-3 w-3 fill-current" /> {subtitle}
            </span>
            <span className="bg-black/80 backdrop-blur-md border border-neutral-800 text-[11px] font-bold text-neutral-200 px-2.5 py-1 rounded-full">
              Quality: {quality}
            </span>
            <span className="bg-red-600/90 backdrop-blur-md text-[11px] font-extrabold text-white px-2.5 py-1 rounded-full">
              {currentServer.provider}
            </span>
          </div>

          {/* Quick instructions floating */}
          {isFallback && !isLoading && (
            <div className="absolute bottom-4 left-4 z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/80 backdrop-blur-sm border border-neutral-800 p-2 rounded-lg text-[11px] text-neutral-400 max-w-xs">
              <div className="flex gap-1.5 items-start">
                <ShieldCheck className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-white font-bold">Veromove Smart Player</span>: Berhasil memproses tautan alternatif. Klik "Ganti Server" di bawah jika video tidak berputar otomatis.
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Custom Player Dashboard / Bar */}
        <div className="bg-neutral-900 border-t border-neutral-800 p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            {/* Player Information */}
            <div>
              <p className="text-xs text-red-500 font-bold uppercase tracking-wider font-mono">
                Sedang Diputar di Veromove
              </p>
              <h3 className="text-sm md:text-base font-extrabold text-white truncate max-w-md">
                {movieTitle}
              </h3>
            </div>

            {/* Custom Interactive Settings Overlays */}
            <div className="flex flex-wrap items-center gap-3">
              
              {/* Volume simulation */}
              <div className="flex items-center gap-1.5 bg-neutral-950 border border-neutral-800 px-3 py-1.5 rounded-xl text-neutral-300 hover:text-white transition-colors">
                <button onClick={() => setIsMuted(!isMuted)}>
                  {isMuted || volume === 0 ? (
                    <VolumeX className="h-4 w-4 text-red-500" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-neutral-400" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    setVolume(Number(e.target.value));
                    setIsMuted(false);
                  }}
                  className="w-16 h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-red-600"
                />
              </div>

              {/* Subtitles Option */}
              <div className="flex items-center gap-1 bg-neutral-950 border border-neutral-800 px-2 rounded-xl">
                <Subtitles className="h-4 w-4 text-neutral-400 ml-1.5" />
                <select
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-neutral-300 py-1.5 pl-1 pr-2 border-0 focus:ring-0 focus:outline-none cursor-pointer"
                >
                  <option value="Indo Sub" className="bg-neutral-900 text-white">Sub Indo</option>
                  <option value="English Sub" className="bg-neutral-900 text-white">Sub Eng</option>
                  <option value="No Sub" className="bg-neutral-900 text-white">Tanpa Sub</option>
                </select>
              </div>

              {/* Quality Selector */}
              <div className="flex items-center gap-1 bg-neutral-950 border border-neutral-800 px-2 rounded-xl">
                <Settings className="h-4 w-4 text-neutral-400 ml-1.5" />
                <select
                  value={quality}
                  onChange={(e) => {
                    setQuality(e.target.value);
                    triggerLoadAnimation();
                  }}
                  className="bg-transparent text-xs font-semibold text-neutral-300 py-1.5 pl-1 pr-2 border-0 focus:ring-0 focus:outline-none cursor-pointer"
                >
                  <option value="1080p" className="bg-neutral-900 text-white">1080p (FHD)</option>
                  <option value="720p" className="bg-neutral-900 text-white">720p (HD)</option>
                  <option value="480p" className="bg-neutral-900 text-white">480p (SD)</option>
                </select>
              </div>

              {/* Theater Mode Button */}
              <button
                onClick={() => setIsTheaterMode(!isTheaterMode)}
                className={`p-2 rounded-xl border transition-colors ${
                  isTheaterMode 
                    ? 'bg-red-600/10 border-red-500 text-red-500' 
                    : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:text-white'
                }`}
                title="Mode Teater"
              >
                {isTheaterMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>

              {/* Cinema Lights dimmer */}
              <button
                onClick={() => onCinemaLightToggle(!cinemaLightDimmed)}
                className={`text-xs px-3 py-2 font-bold rounded-xl border transition-colors flex items-center gap-1 ${
                  cinemaLightDimmed
                    ? 'bg-yellow-500/10 border-yellow-500 text-yellow-500'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:text-white'
                }`}
              >
                💡 {cinemaLightDimmed ? 'Nyalakan Lampu' : 'Matikan Lampu'}
              </button>

            </div>
          </div>
        </div>

      </div>

      {/* Server Selection Buttons Section */}
      <div className="mt-4 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl p-4">
        <h4 className="text-sm font-bold text-white mb-2.5 flex items-center gap-1.5">
          <Server className="h-4 w-4 text-red-500" />
          PILIH SERVER STREAMING (Ganti server jika buffering / error)
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {servers.map((server, idx) => (
            <button
              key={idx}
              onClick={() => handleServerChange(idx)}
              className={`p-3 rounded-xl border text-xs font-bold transition-all duration-300 text-left flex flex-col justify-between cursor-pointer ${
                idx === activeServerIdx
                  ? 'bg-red-600 text-white border-red-500 shadow-lg shadow-red-600/20'
                  : 'bg-neutral-950 hover:bg-neutral-800 text-neutral-300 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <span className="truncate block font-extrabold">{server.provider}</span>
              <span className={`text-[10px] mt-1 font-medium font-mono ${idx === activeServerIdx ? 'text-red-100' : 'text-neutral-500'}`}>
                {server.quality || 'Auto FHD'}
              </span>
            </button>
          ))}
        </div>
      </div>
      
    </div>
  );
}
