import React, { useState, useEffect } from 'react';
import { Leaf, Menu, X, ChevronRight, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../lib/ThemeContext';

export default function Header({ onStartAnalysis }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  // Add scroll listener for dynamic styling
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="flex justify-center w-full px-4 pt-4 sticky top-0 z-50">
      <header 
        className={`w-full max-w-7xl transition-all duration-500 rounded-2xl flex items-center justify-between px-6 py-3 relative overflow-visible ${
          scrolled 
            ? 'glass border border-slate-300 dark:border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)] bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl' 
            : 'bg-transparent border border-transparent backdrop-blur-none'
        }`}
      >
        {/* Animated Background Glow on Scroll */}
        {scrolled && (
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 dark:from-emerald-500/10 via-transparent to-cyan-500/5 dark:to-cyan-500/10 pointer-events-none rounded-2xl transition-colors duration-500" />
        )}

        {/* Brand Logo */}
        <div className="flex items-center gap-3 cursor-pointer group relative z-10">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-100 dark:from-emerald-600/30 to-emerald-200 dark:to-emerald-900/50 border border-emerald-300 dark:border-emerald-500/30 group-hover:shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-all overflow-hidden shrink-0">
            <div className="absolute inset-0 bg-emerald-500 opacity-0 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
            <Leaf className="w-6 h-6 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
          </div>
          <span className="text-xl sm:text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 dark:from-white to-slate-500 dark:to-slate-400 group-hover:to-emerald-700 dark:group-hover:to-white transition-colors whitespace-nowrap">
            PlantLife
          </span>
        </div>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-4 relative z-10">
          
          <button 
            onClick={toggleTheme}
            className="text-slate-500 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400 transition-colors p-2 rounded-full hover:bg-slate-200 dark:hover:bg-white/5"
            title="Toggle Theme"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>


          <button 
            onClick={onStartAnalysis}
            className="group relative px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl overflow-hidden shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all active:scale-95"
          >
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out z-0"></div>
            <span className="relative z-10 font-bold text-white text-sm flex items-center gap-2">
              Start Analysis
              <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </span>
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          className="md:hidden p-2 text-slate-800 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-white bg-slate-200/50 dark:bg-white/5 rounded-lg border border-slate-300 dark:border-white/10 relative z-10"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Mobile Dropdown (simplified) */}
        {mobileMenuOpen && (
          <div className="absolute top-[85px] left-4 right-4 p-4 glass-card md:hidden flex flex-col gap-4 animate-fade-in z-40 border-primary/20 shadow-2xl">
            <div className="flex justify-between items-center px-2">
              <span className="font-bold text-slate-800 dark:text-white">Appearance</span>
              <button 
                onClick={toggleTheme}
                className="p-2 bg-slate-200 dark:bg-slate-800 rounded-full text-slate-700 dark:text-slate-300"
              >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
            <button 
              onClick={() => {
                onStartAnalysis && onStartAnalysis();
                setMobileMenuOpen(false);
              }}
              className="mt-2 w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl text-white font-bold shadow-lg flex justify-center items-center gap-2"
            >
              Start Analysis <ChevronRight size={18} />
            </button>
          </div>
        )}
      </header>
    </div>
  );
}
