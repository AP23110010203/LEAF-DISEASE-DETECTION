import React, { useState } from 'react';
import { Cpu, ChevronDown, ChevronUp, Layers, GitBranch, Zap, Box } from 'lucide-react';

// ── MobileNetV2 bottleneck config ──────────────────────────────────────────
const BOTTLENECK_CONFIGS = [
  { t: 1,  c: 16,  n: 1, s: 1 },
  { t: 6,  c: 24,  n: 2, s: 2 },
  { t: 6,  c: 32,  n: 3, s: 2 },
  { t: 6,  c: 64,  n: 4, s: 2 },
  { t: 6,  c: 96,  n: 3, s: 1 },
  { t: 6,  c: 160, n: 3, s: 2 },
  { t: 6,  c: 320, n: 1, s: 1 },
];

// ── Colour palette per layer type ─────────────────────────────────────────
const COLORS = {
  input:       { bg: 'bg-sky-500/15',     border: 'border-sky-500/40',     text: 'text-sky-300',     glow: 'rgba(14,165,233,0.25)' },
  conv:        { bg: 'bg-violet-500/15',  border: 'border-violet-500/40',  text: 'text-violet-300',  glow: 'rgba(139,92,246,0.25)' },
  bottleneck:  { bg: 'bg-emerald-500/15', border: 'border-emerald-500/40', text: 'text-emerald-300', glow: 'rgba(16,185,129,0.25)' },
  pool:        { bg: 'bg-amber-500/15',   border: 'border-amber-500/40',   text: 'text-amber-300',   glow: 'rgba(245,158,11,0.25)' },
  dense:       { bg: 'bg-rose-500/15',    border: 'border-rose-500/40',    text: 'text-rose-300',    glow: 'rgba(244,63,94,0.25)'  },
};

// ── Individual layer card ─────────────────────────────────────────────────
function LayerBlock({ label, detail, shape, type, wide = false }) {
  const c = COLORS[type] ?? COLORS.conv;
  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-xl border px-4 py-3 transition-transform hover:-translate-y-0.5 ${c.bg} ${c.border} ${wide ? 'w-full' : 'w-full'}`}
      style={{ boxShadow: `0 0 14px ${c.glow}` }}
    >
      <span className={`text-xs font-black uppercase tracking-wider ${c.text}`}>{label}</span>
      {detail && <span className="text-[10px] text-slate-400 mt-0.5 font-mono">{detail}</span>}
      {shape  && <span className={`text-[10px] font-bold mt-1 ${c.text} opacity-70`}>{shape}</span>}
    </div>
  );
}

// ── Arrow connector ────────────────────────────────────────────────────────
function Arrow() {
  return (
    <div className="flex flex-col items-center py-0.5 shrink-0">
      <div className="w-px h-4 bg-gradient-to-b from-slate-600 to-slate-500" />
      <div className="w-0 h-0 border-l-4 border-r-4 border-t-6 border-l-transparent border-r-transparent border-t-slate-500" style={{ borderTopWidth: 6 }} />
    </div>
  );
}

// ── Inverted-residual block detail panel ──────────────────────────────────
function InvertedResidualDetail() {
  return (
    <div className="mt-4 p-4 rounded-xl bg-slate-900/80 border border-white/10">
      <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-3 flex items-center gap-2">
        <GitBranch size={12} /> Inverted Residual Block (Bottleneck)
      </p>
      <div className="flex gap-4 flex-wrap">
        {/* Main path */}
        <div className="flex flex-col items-center gap-1 min-w-[120px]">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Main Path</div>
          {[
            { l: 'Pointwise Conv', d: '1×1 ×t·c', c: 'text-violet-300 border-violet-500/40 bg-violet-500/10' },
            { l: 'Batch Norm + ReLU6', d: '', c: 'text-slate-300 border-slate-600 bg-slate-800/50' },
            { l: 'Depthwise Conv', d: '3×3 DW', c: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10' },
            { l: 'Batch Norm + ReLU6', d: '', c: 'text-slate-300 border-slate-600 bg-slate-800/50' },
            { l: 'Pointwise Conv', d: '1×1 project', c: 'text-violet-300 border-violet-500/40 bg-violet-500/10' },
            { l: 'Batch Norm', d: 'NO activation', c: 'text-slate-300 border-slate-600 bg-slate-800/50' },
          ].map((r, i) => (
            <div key={i} className={`w-full rounded-lg border px-3 py-1.5 text-center ${r.c}`}>
              <div className="text-[10px] font-bold">{r.l}</div>
              {r.d && <div className="text-[9px] font-mono opacity-70">{r.d}</div>}
            </div>
          ))}
        </div>

        {/* Skip connection */}
        <div className="flex flex-col items-center justify-center gap-2 min-w-[90px]">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Skip (if s=1)</div>
          <div className="w-px h-28 border-l-2 border-dashed border-slate-600" />
          <span className="text-[10px] text-slate-400">Identity / Residual</span>
          <div className="w-px h-16 border-l-2 border-dashed border-slate-600" />
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-2 text-[10px] mt-6 min-w-[120px]">
          <p className="text-slate-500 uppercase tracking-wider font-bold">Legend</p>
          {[
            { col: 'bg-violet-400', l: 'Pointwise (1×1)' },
            { col: 'bg-emerald-400', l: 'Depthwise (3×3)' },
            { col: 'bg-slate-400', l: 'Batch Norm' },
            { col: 'bg-sky-400', l: 'ReLU6' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${item.col}`} />
              <span className="text-slate-400">{item.l}</span>
            </div>
          ))}
          <div className="mt-2 border-t border-white/10 pt-2">
            <p className="text-slate-500 uppercase tracking-wider font-bold mb-1">Variables</p>
            <div className="text-slate-400 space-y-0.5">
              <div><span className="text-emerald-400 font-mono">t</span> = expansion factor</div>
              <div><span className="text-sky-400 font-mono">c</span> = output channels</div>
              <div><span className="text-amber-400 font-mono">s</span> = stride</div>
              <div><span className="text-rose-400 font-mono">n</span> = repetitions</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────
export default function ModelArchitecture() {
  const [showDetail, setShowDetail] = useState(false);

  return (
    <div className="glass-panel p-6 relative overflow-hidden mt-6">
      {/* Background glow */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-violet-500/5 rounded-full blur-[80px] pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-2 relative z-10 flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center">
            <Cpu className="text-violet-400" size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">MobileNetV2 Architecture</h3>
            <p className="text-slate-500 text-xs">Transfer-learned backbone used for leaf disease classification</p>
          </div>
        </div>

        {/* Stats chips */}
        <div className="flex gap-2 flex-wrap">
          {[
            { icon: Layers, label: '53 Layers', color: 'text-violet-400 bg-violet-500/10 border-violet-500/30' },
            { icon: Zap,    label: '3.4M Params', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
            { icon: Box,    label: '224×224 Input', color: 'text-sky-400 bg-sky-500/10 border-sky-500/30' },
          ].map(({ icon: Icon, label, color }) => (
            <span key={label} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${color}`}>
              <Icon size={12} /> {label}
            </span>
          ))}
        </div>
      </div>

      <div className="h-px w-full bg-white/5 mb-6" />

      {/* Architecture flow */}
      <div className="relative z-10 flex flex-col md:flex-row gap-6">

        {/* ── LEFT: Layer flow ────────────────────────────── */}
        <div className="flex-1 flex flex-col items-center gap-0 min-w-0">
          <LayerBlock type="input"      label="Input"               detail="RGB Image"            shape="224 × 224 × 3" />
          <Arrow />
          <LayerBlock type="conv"       label="Conv2D"              detail="32 filters, 3×3, s=2" shape="112 × 112 × 32" />
          <Arrow />
          <LayerBlock type="conv"       label="BatchNorm + ReLU6"   detail=""                     shape="" />
          <Arrow />

          {/* Bottleneck blocks */}
          {BOTTLENECK_CONFIGS.map((cfg, idx) => (
            <React.Fragment key={idx}>
              <div
                className="w-full rounded-xl border bg-emerald-500/10 border-emerald-500/30 px-4 py-3 flex items-center justify-between cursor-pointer hover:-translate-y-0.5 transition-transform"
                style={{ boxShadow: '0 0 14px rgba(16,185,129,0.15)' }}
                onClick={() => setShowDetail(v => !v)}
                title="Click to toggle block detail"
              >
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
                    Bottleneck ×{cfg.n}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 ml-2">
                    t={cfg.t}, c={cfg.c}, s={cfg.s}
                  </span>
                </div>
                <span className="text-[10px] text-emerald-400/70 font-mono">— × {cfg.c}</span>
              </div>
              {idx < BOTTLENECK_CONFIGS.length - 1 && <Arrow />}
            </React.Fragment>
          ))}

          <Arrow />
          <LayerBlock type="conv"       label="Conv2D Pointwise"    detail="1280 filters, 1×1"    shape="7 × 7 × 1280" />
          <Arrow />
          <LayerBlock type="conv"       label="BatchNorm + ReLU6"   detail=""                     shape="" />
          <Arrow />
          <LayerBlock type="pool"       label="Global Avg Pooling"  detail="Spatial → vector"     shape="1 × 1 × 1280" />
          <Arrow />
          <LayerBlock type="dense"      label="Dense (FC)"          detail="15 classes"           shape="1 × 1 × 15" />
          <Arrow />
          <LayerBlock type="dense"      label="Softmax"             detail="Probability output"   shape="15 probabilities" />

          {/* Toggle hint */}
          <button
            onClick={() => setShowDetail(v => !v)}
            className="mt-4 flex items-center gap-2 text-xs text-emerald-400 hover:text-emerald-300 transition-colors font-semibold"
          >
            {showDetail ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {showDetail ? 'Hide' : 'Show'} Bottleneck Block Detail
          </button>

          {showDetail && <InvertedResidualDetail />}
        </div>

        {/* ── RIGHT: Config table ─────────────────────────── */}
        <div className="w-full md:w-72 shrink-0 flex flex-col gap-4">
          {/* Legend */}
          <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4">
            <p className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Layers size={12} className="text-violet-400" /> Layer Legend
            </p>
            <div className="space-y-2">
              {Object.entries(COLORS).map(([key, c]) => (
                <div key={key} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded border ${c.bg} ${c.border}`} />
                  <span className={`text-[11px] font-semibold capitalize ${c.text}`}>{key}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottleneck config table */}
          <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4 overflow-x-auto">
            <p className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-3 flex items-center gap-2">
              <GitBranch size={12} className="text-emerald-400" /> Bottleneck Config
            </p>
            <table className="w-full text-[11px] text-center">
              <thead>
                <tr className="text-slate-500 border-b border-white/10">
                  <th className="pb-2 font-bold text-emerald-400">t</th>
                  <th className="pb-2 font-bold text-sky-400">c</th>
                  <th className="pb-2 font-bold text-rose-400">n</th>
                  <th className="pb-2 font-bold text-amber-400">s</th>
                </tr>
              </thead>
              <tbody>
                {BOTTLENECK_CONFIGS.map((r, i) => (
                  <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-1.5 font-mono text-emerald-300">{r.t}</td>
                    <td className="py-1.5 font-mono text-sky-300">{r.c}</td>
                    <td className="py-1.5 font-mono text-rose-300">{r.n}</td>
                    <td className="py-1.5 font-mono text-amber-300">{r.s}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 text-[9px] text-slate-600 space-y-0.5">
              <div>t = expansion factor &nbsp;|&nbsp; c = output channels</div>
              <div>n = repetitions &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;|&nbsp; s = stride</div>
            </div>
          </div>

          {/* Key facts */}
          <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4">
            <p className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Zap size={12} className="text-amber-400" /> Key Facts
            </p>
            <div className="space-y-2 text-[11px] text-slate-400">
              {[
                ['Backbone',        'MobileNetV2 (ImageNet)'],
                ['Fine-tuning',     'Top layers unfrozen'],
                ['Input size',      '224 × 224 × 3 (RGB)'],
                ['Output classes',  '15 (PlantVillage)'],
                ['Activation',      'ReLU6 + Softmax'],
                ['Optimizer',       'Adam'],
                ['Parameters',      '~3.4M total'],
                ['Depthwise Conv',  'Separable 3×3'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2 border-b border-white/5 pb-1.5">
                  <span className="text-slate-500 shrink-0">{k}</span>
                  <span className="text-slate-300 font-semibold text-right">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
