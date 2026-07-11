import { Film, Globe, ShieldAlert, Heart, Play, Mail, HelpCircle } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-neutral-950 border-t border-neutral-900 text-neutral-400 mt-20 pt-12 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Logo & About */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2">
              <div className="bg-red-600 p-1.5 rounded-lg text-white shadow-md">
                <Film className="h-5 w-5" />
              </div>
              <span className="text-xl font-black tracking-wider text-white">
                VERO<span className="text-red-500 font-extrabold">MOVE</span>
              </span>
            </div>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              Veromove adalah platform streaming film gratis dengan kualitas visual terbaik dan database terlengkap. Nikmati nonton film favoritmu, dari aksi mendebarkan hingga romansa manis tanpa biaya.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a 
                href="#" 
                className="bg-neutral-900 hover:bg-red-600 hover:text-white p-2 rounded-lg border border-neutral-800 transition-colors"
                title="Website"
              >
                <Globe className="h-4 w-4" />
              </a>
              <a 
                href="#" 
                className="bg-neutral-900 hover:bg-red-600 hover:text-white p-2 rounded-lg border border-neutral-800 transition-colors"
                title="Hubungi Kami"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a 
                href="#" 
                className="bg-neutral-900 hover:bg-red-600 hover:text-white p-2 rounded-lg border border-neutral-800 transition-colors"
                title="Bantuan"
              >
                <HelpCircle className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-white font-bold text-sm tracking-widest uppercase border-b-2 border-red-500 pb-1.5 w-fit">
              Halaman Utama
            </h4>
            <ul className="space-y-2 text-sm font-medium">
              <li>
                <a href="#" className="hover:text-red-400 transition-colors duration-200 flex items-center gap-1.5">
                  <Play className="h-3 w-3 text-red-500" /> Beranda Utama
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-red-400 transition-colors duration-200 flex items-center gap-1.5">
                  <Play className="h-3 w-3 text-red-500" /> Film Populer (Trending)
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-red-400 transition-colors duration-200 flex items-center gap-1.5">
                  <Play className="h-3 w-3 text-red-500" /> Daftar Tonton (Watchlist)
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-red-400 transition-colors duration-200 flex items-center gap-1.5">
                  <Play className="h-3 w-3 text-red-500" /> Riwayat Nonton (History)
                </a>
              </li>
            </ul>
          </div>

          {/* Legal / Disclaimer info */}
          <div className="space-y-4">
            <h4 className="text-white font-bold text-sm tracking-widest uppercase border-b-2 border-red-500 pb-1.5 w-fit flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-red-500" /> Disclaimer
            </h4>
            <p className="text-[12px] text-neutral-500 leading-relaxed">
              Veromove tidak menyimpan file video apapun di server internal kami. Seluruh konten didapatkan dari pencarian publik di jaringan internet (seperti LayarKaca21 / LK21, LK21-Home, LK21-Trending) melalui REST API pihak ketiga. Veromove hanya menempelkan tautan pemutar video demi kenyamanan pengguna.
            </p>
          </div>

        </div>

        {/* Divider & Copyright */}
        <div className="border-t border-neutral-900 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-neutral-500 text-center md:text-left">
            &copy; {currentYear} <span className="text-neutral-300 font-semibold">Veromove Premium Streaming</span>. Seluruh Hak Cipta Dilindungi Undang-Undang.
          </p>
          <p className="text-xs text-neutral-600 flex items-center gap-1 justify-center">
            Dibuat dengan <Heart className="h-3 w-3 text-red-600 fill-current animate-bounce" /> untuk pecinta film di Indonesia.
          </p>
        </div>

      </div>
    </footer>
  );
}
