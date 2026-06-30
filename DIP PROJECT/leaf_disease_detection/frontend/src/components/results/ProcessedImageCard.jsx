import React from 'react';
import { Sparkles, ImageIcon, Zap, BarChart2 } from 'lucide-react';

function ImagePanel({ title, subtitle, imageUrl, badge, badgeIcon: BadgeIcon, badgeColor, glowColor, isPlot }) {
  if (!imageUrl) return null;

  return (
    <div className="flex-1 min-w-0 flex flex-col gap-3">
      {/* Badge label */}
      <div className="flex items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${badgeColor}`}
        >
          {BadgeIcon && <BadgeIcon size={13} />}
          {badge}
        </span>
      </div>
      <p className="text-slate-400 text-xs leading-relaxed">{subtitle}</p>

      {/* Image container */}
      <div
        className="relative bg-black/50 rounded-xl overflow-hidden border border-white/5 flex items-center justify-center p-2"
        style={{ boxShadow: `0 0 24px ${glowColor}` }}
      >
        {isPlot ? (
          /* Colormap plot: white bg looks better with a white card */
          <div className="bg-white rounded-lg overflow-hidden w-full flex items-center justify-center">
            <img
              src={imageUrl}
              alt={title}
              className="rounded-lg object-contain max-h-72 w-full hover:scale-105 transition-transform duration-500 cursor-pointer"
            />
          </div>
        ) : (
          <img
            src={imageUrl}
            alt={title}
            className="rounded-lg object-contain max-h-72 w-full hover:scale-105 transition-transform duration-500 cursor-pointer"
          />
        )}
      </div>
    </div>
  );
}

export default function ProcessedImageCard({ imageUrl, originalImageUrl, saltPepperImageUrl, colormapImageUrl }) {
  const hasAny = imageUrl || originalImageUrl || saltPepperImageUrl || colormapImageUrl;
  if (!hasAny) return null;

  return (
    <div className="glass-panel mt-6 p-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none" />

      {/* Header */}
      <div className="flex items-center gap-3 mb-2 relative z-10">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
          <Sparkles className="text-emerald-400" size={20} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight">Diagnostic Image Processing</h3>
          <p className="text-slate-500 text-xs">Digital Image Processing (DIP) pipeline applied to your upload</p>
        </div>
      </div>

      <div className="h-px w-full bg-white/5 mb-6" />

      {/* Top row: Original + Salt & Pepper + Analysis */}
      <div className="flex flex-col md:flex-row gap-6 relative z-10 mb-6">
        <ImagePanel
          title="Original"
          badge="Original Upload"
          badgeIcon={ImageIcon}
          badgeColor="text-sky-400 bg-sky-500/10 border-sky-500/30"
          glowColor="rgba(14,165,233,0.08)"
          subtitle="The raw image as uploaded — no processing applied."
          imageUrl={originalImageUrl}
        />

        <ImagePanel
          title="Salt & Pepper Noise"
          badge="Salt & Pepper Noise"
          badgeIcon={Zap}
          badgeColor="text-amber-400 bg-amber-500/10 border-amber-500/30"
          glowColor="rgba(245,158,11,0.08)"
          subtitle="Impulse noise (salt = white, pepper = black) at 2% density — a classical DIP robustness test."
          imageUrl={saltPepperImageUrl}
        />

        <ImagePanel
          title="Analysis Overlay"
          badge="Neural Analysis"
          badgeIcon={Sparkles}
          badgeColor="text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
          glowColor="rgba(16,185,129,0.08)"
          subtitle="Segmentation mask + edge detection highlighting diseased tissue boundaries."
          imageUrl={imageUrl}
        />
      </div>

      {/* Bottom row: Colormap false-color visualization (full width) */}
      {colormapImageUrl && (
        <>
          <div className="h-px w-full bg-white/5 mb-6" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border text-violet-400 bg-violet-500/10 border-violet-500/30">
                <BarChart2 size={13} />
                False-Color (Jet Colormap)
              </span>
            </div>
            <p className="text-slate-400 text-xs mb-4 max-w-2xl leading-relaxed">
              Grayscale conversion mapped through the <strong className="text-violet-300">jet</strong> colormap — a standard Digital Image Processing (DIP) technique
              that reveals intensity patterns invisible to the naked eye. The yellow regions represent
              high-intensity (bright/background) pixels, while cyan/blue areas highlight darker leaf tissue.
              Pixel coordinate axes are shown exactly as in classical DIP analysis tools.
            </p>
            <div className="bg-white rounded-xl overflow-hidden border border-violet-500/20 shadow-[0_0_30px_rgba(139,92,246,0.15)] flex items-center justify-center p-1 max-w-2xl mx-auto">
              <img
                src={colormapImageUrl}
                alt="Jet Colormap False-Color Visualization"
                className="rounded-lg object-contain w-full hover:scale-105 transition-transform duration-500 cursor-pointer"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
