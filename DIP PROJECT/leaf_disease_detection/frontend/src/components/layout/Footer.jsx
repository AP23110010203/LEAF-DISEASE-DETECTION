import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full mt-24 border-t border-white/10 py-8 text-center text-slate-400 text-sm">
      <div className="container mx-auto px-4">
        <p>© {new Date().getFullYear()} PlantLife Disease Detection System. All rights reserved.</p>
        <p className="mt-2 text-slate-500">Built for precision agriculture & crop monitoring.</p>
      </div>
    </footer>
  );
}
