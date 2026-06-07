import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <header
        id="top-app-bar"
        className={`fixed top-0 left-0 w-full z-50 flex justify-between items-center px-margin-mobile md:px-margin-desktop py-md transition-all duration-300 border-b ${
          isScrolled 
            ? 'shadow-md bg-black/80 backdrop-blur-xl border-transparent' 
            : 'bg-transparent border-white/20'
        }`}
      >
      {/* Brand Logo */}
      <Link to="/" className="flex items-center gap-sm hover:opacity-80 transition-opacity">
        <span
          className="material-symbols-outlined text-primary-fixed text-3xl drop-shadow-md"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          recycling
        </span>
        <span className="text-headline-sm font-headline-md font-bold text-white drop-shadow-md">
          EcoKadia
        </span>
      </Link>

      {/* Desktop Nav */}
      <nav className="hidden md:flex gap-lg items-center">
        <a
          className="text-label-md font-label-md text-white font-bold relative group drop-shadow-md"
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          Beranda
          <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-primary-fixed transform scale-x-100 transition-transform duration-300"></span>
        </a>
        <a
          className="text-label-md font-label-md text-white/90 hover:text-white relative group transition-colors drop-shadow-md"
          href="#how-it-works"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          Cara Kerja
          <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-primary-fixed transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
        </a>
        <a
          className="text-label-md font-label-md text-white/90 hover:text-white relative group transition-colors drop-shadow-md"
          href="#waste-categories"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('waste-categories')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          Kategori
          <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-primary-fixed transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
        </a>
      </nav>

      {/* Actions (Login / Register restored as requested) */}
      <div className="flex items-center gap-md">
        <Link 
          to="/login" 
          className="text-label-md font-label-md text-white font-bold hover:bg-white/10 transition-all hover:scale-105 active:scale-95 rounded-full px-4 py-2 drop-shadow-md"
        >
          Masuk
        </Link>
        <Link 
          to="/register" 
          className="bg-primary-fixed text-on-primary-fixed hover:bg-inverse-primary transition-all hover:scale-105 active:scale-95 rounded-full px-5 py-2 text-label-md font-label-md shadow-lg"
        >
          Daftar
        </Link>
        {/* Mobile menu button */}
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className="md:hidden text-white drop-shadow-md hover:opacity-80 transition-opacity"
        >
          <span className="material-symbols-outlined text-[28px]">menu</span>
        </button>
      </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] md:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Menu Drawer */}
      <div className={`fixed top-0 right-0 h-full w-64 bg-white shadow-2xl z-[70] transform transition-transform duration-300 ease-in-out md:hidden flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-5 border-b border-outline-variant/30 flex justify-between items-center bg-gray-50">
          <span className="font-bold text-on-surface text-[18px]">Menu</span>
          <button onClick={() => setIsMobileMenuOpen(false)} className="text-on-surface-variant hover:bg-surface-variant p-2 rounded-full transition-colors flex items-center justify-center">
             <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="flex flex-col p-5 gap-6">
          <a
            className="text-[16px] font-bold text-on-surface flex items-center gap-3"
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              setIsMobileMenuOpen(false);
              document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <span className="material-symbols-outlined text-primary">home</span>
            Beranda
          </a>
          <a
            className="text-[16px] font-bold text-on-surface flex items-center gap-3"
            href="#how-it-works"
            onClick={(e) => {
              e.preventDefault();
              setIsMobileMenuOpen(false);
              document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <span className="material-symbols-outlined text-primary">info</span>
            Cara Kerja
          </a>
          <a
            className="text-[16px] font-bold text-on-surface flex items-center gap-3"
            href="#waste-categories"
            onClick={(e) => {
              e.preventDefault();
              setIsMobileMenuOpen(false);
              document.getElementById('waste-categories')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <span className="material-symbols-outlined text-primary">category</span>
            Kategori
          </a>
          
          <div className="mt-4 pt-6 border-t border-outline-variant/30 flex flex-col gap-3">
            <Link 
              to="/login" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full text-center py-3 rounded-xl font-bold text-primary border-2 border-primary hover:bg-primary/5 transition-colors"
            >
              Masuk
            </Link>
            <Link 
              to="/register" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full text-center py-3 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 shadow-md transition-colors"
            >
              Daftar
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
