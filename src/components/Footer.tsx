import { MapPin, Phone, Instagram, Twitter, Facebook } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-black border-t-2 border-white/10 pt-16 pb-8 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
        <div className="space-y-6">
          <h2 className="text-4xl anime-text">TRENDY FASHION</h2>
          <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
            The ultimate destination for anime-inspired streetwear and high-fashion trends. 
            Join the movement and define your style.
          </p>
          <div className="flex gap-4">
            <a href="#" className="p-2 border border-white/20 hover:border-accent hover:text-accent transition-all">
              <Instagram size={20} />
            </a>
            <a href="#" className="p-2 border border-white/20 hover:border-accent hover:text-accent transition-all">
              <Twitter size={20} />
            </a>
            <a href="#" className="p-2 border border-white/20 hover:border-accent hover:text-accent transition-all">
              <Facebook size={20} />
            </a>
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="font-display font-bold text-xl uppercase tracking-widest border-b-2 border-accent inline-block pb-1">
            ABOUT US
          </h3>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <MapPin className="text-accent shrink-0" size={20} />
              <div>
                <p className="font-bold text-sm uppercase tracking-tight">LOCATION</p>
                <p className="text-gray-400 text-sm">MARKET PLACE ALONG SIRIBA ROAD ON UR LEFT</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Phone className="text-accent shrink-0" size={20} />
              <div>
                <p className="font-bold text-sm uppercase tracking-tight">CONTACT</p>
                <p className="text-gray-400 text-sm">0100581367</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="font-display font-bold text-xl uppercase tracking-widest border-b-2 border-accent inline-block pb-1">
            NEWSLETTER
          </h3>
          <p className="text-gray-400 text-sm">Get the latest drops and exclusive offers.</p>
          <form className="flex">
            <input 
              type="email" 
              placeholder="YOUR EMAIL" 
              className="bg-white/5 border border-white/20 px-4 py-2 flex-grow focus:outline-none focus:border-accent transition-colors text-sm"
            />
            <button className="bg-white text-black px-6 py-2 font-bold text-xs uppercase hover:bg-accent hover:text-white transition-all">
              JOIN
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-white/5 flex flex-col md:row justify-between items-center gap-4">
        <p className="text-gray-600 text-[10px] uppercase tracking-[0.2em]">
          © 2026 TRENDY FASHION. ALL RIGHTS RESERVED.
        </p>
        <div className="flex gap-6 text-gray-600 text-[10px] uppercase tracking-[0.2em]">
          <a href="#" className="hover:text-white">Privacy Policy</a>
          <a href="#" className="hover:text-white">Terms of Service</a>
          <a href="#" className="hover:text-white">Shipping Info</a>
        </div>
      </div>
    </footer>
  );
}
