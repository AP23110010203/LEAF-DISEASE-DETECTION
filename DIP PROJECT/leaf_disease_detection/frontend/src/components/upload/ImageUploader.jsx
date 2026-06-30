import React, { useState, useRef } from 'react';
import { ScanSearch, Image as ImageIcon, X, Loader2, Info, UploadCloud } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function ImageUploader({ onFileChange, onUpload, file, previewUrl, isLoading, error }) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type.startsWith('image/')) {
        onFileChange({ target: { files: [droppedFile] } });
      }
    }
  };

  const handleClear = () => {
    onFileChange({ target: { files: [] } });
  };

  return (
    <div id="upload" className="w-full max-w-3xl mx-auto glass-panel p-10 animate-fade-up relative z-10 my-16">
      
      {/* Decorative Corner Accents */}
      <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-emerald-500/50 rounded-tl-2xl"></div>
      <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-cyan-500/50 rounded-tr-2xl"></div>
      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-emerald-500/50 rounded-bl-2xl"></div>
      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-cyan-500/50 rounded-br-2xl"></div>

      <div className="text-center mb-8 flex flex-col items-center">
        <div className="p-3 bg-white/5 rounded-2xl mb-4 shadow-inner border border-white/10">
          <ScanSearch className="w-8 h-8 text-emerald-400" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Diagnostic Scanner</h2>
        <p className="text-slate-400 font-light">Load organic material imagery (JPG, PNG) for neural processing.</p>
      </div>

      <div
        className={cn(
          "relative border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center transition-all duration-500 group overflow-hidden",
          isDragging ? "border-emerald-500 bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.2)]" : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:border-emerald-500/50",
          previewUrl ? "border-transparent bg-transparent p-0" : ""
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !previewUrl && fileInputRef.current?.click()}
      >
        <input
          type="file"
          accept="image/*"
          className="hidden"
          ref={fileInputRef}
          onChange={onFileChange}
          disabled={isLoading}
        />

        {previewUrl ? (
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden group/preview bg-slate-100 dark:bg-[#050B14]">
            <img src={previewUrl} alt="Preview" className={cn("w-full h-full object-contain transition-transform duration-700", isLoading ? "scale-105 blur-[2px] opacity-60" : "group-hover/preview:scale-105")} />
            
            {/* Hover Delete Action */}
            {!isLoading && (
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/preview:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-sm">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClear();
                  }}
                  className="bg-red-500/80 hover:bg-red-500 text-white p-4 rounded-full flex items-center justify-center transition-all transform hover:scale-110 shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                  title="Remove image"
                >
                  <X size={24} />
                </button>
              </div>
            )}
            
            {/* High-Tech Loading Overlay */}
            {isLoading && (
              <>
                {/* Laser Scanning Animation */}
                <div className="absolute left-0 right-0 h-1 bg-emerald-500 dark:bg-emerald-400 shadow-[0_0_15px_rgba(16,185,129,1)] z-20 animate-laser-sweep"></div>
                
                <div className="absolute inset-0 bg-white/80 dark:bg-[#050B14]/80 backdrop-blur-md flex flex-col items-center justify-center z-10 transition-opacity duration-300">
                  <div className="relative mb-6">
                    <Loader2 className="w-16 h-16 text-emerald-600 dark:text-emerald-400 animate-spin absolute inset-0 opacity-20" />
                    <ScanSearch className="w-16 h-16 text-cyan-600 dark:text-cyan-400 animate-pulse relative z-10" />
                  </div>
                  <p className="text-emerald-700 dark:text-emerald-300 font-bold tracking-widest uppercase text-sm animate-pulse drop-shadow-md">Running Neural Diagnostics...</p>
                  
                  <div className="w-64 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full mt-6 overflow-hidden border border-slate-300 dark:border-white/5">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full w-1/2 animate-[progressAnim_2s_ease-in-out_infinite] shadow-[0_0_10px_rgba(16,185,129,0.8)]"></div>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-24 h-24 rounded-3xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-white/5 flex items-center justify-center mb-6 shadow-inner cursor-pointer group-hover:scale-110 group-hover:bg-emerald-500/10 group-hover:border-emerald-500/30 transition-all duration-500">
              <UploadCloud size={48} className="text-slate-400 dark:text-slate-400 group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors duration-500 drop-shadow-lg" />
            </div>
            <p className="text-xl font-bold text-slate-800 dark:text-slate-300 mb-2 group-hover:text-emerald-700 dark:group-hover:text-white transition-colors">
              Drag & Drop organic material
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-500 mb-8 font-light tracking-wide uppercase">- OR -</p>
            <button className="px-8 py-3 bg-white dark:bg-white/5 hover:bg-emerald-50 dark:hover:bg-emerald-500/20 border border-slate-200 dark:border-white/10 hover:border-emerald-500/50 text-slate-700 hover:text-emerald-700 dark:text-white rounded-xl transition-all duration-300 font-bold tracking-wide shadow-sm">
              Initialize File Browser
            </button>
          </div>
        )}
      </div>

      {file && !isLoading && (
        <div className="mt-10 flex justify-center animate-fade-up">
          <button
            onClick={onUpload}
            className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 hover:brightness-110 text-white rounded-xl font-bold text-lg shadow-[0_0_30px_rgba(16,185,129,0.3)] transition-all flex items-center justify-center gap-3 transform hover:-translate-y-1"
          >
            <ScanSearch size={22} className="animate-pulse" />
            Engage Analysis Core
          </button>
        </div>
      )}
    </div>
  );
}
