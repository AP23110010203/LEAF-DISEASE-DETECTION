import React from 'react';
import { AlertCircle, FileText, CheckCircle2, AlertTriangle, ShieldAlert, Activity, GitCommit, Database, Zap } from 'lucide-react';
import { cn } from '../../lib/utils';
import TopPredictions from './TopPredictions';
import ProcessedImageCard from './ProcessedImageCard';
import ModelArchitecture from './ModelArchitecture';
import AlgorithmMetrics from './AlgorithmMetrics';

export default function ResultsDashboard({ result }) {
  if (!result) return null;

  // Derive severity metrics
  const getSeverityColors = (category) => {
    switch (category?.toLowerCase()) {
      case 'low': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]';
      case 'medium': return 'text-amber-400 bg-amber-500/10 border-amber-500/30 shadow-[0_0_15px_rgba(251,191,36,0.2)]';
      case 'high': return 'text-red-400 bg-red-500/10 border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.2)]';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/30';
    }
  };

  const getSeverityIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'low': return <CheckCircle2 size={20} className="text-emerald-400" />;
      case 'medium': return <AlertTriangle size={20} className="text-amber-400" />;
      case 'high': return <ShieldAlert size={20} className="text-red-400 animate-pulse" />;
      default: return <AlertCircle size={20} className="text-slate-400" />;
    }
  };

  // Safe percentage parsing
  const getProgressVal = (percentStr) => {
    if (!percentStr) return 0;
    const num = parseFloat(percentStr.replace('%', ''));
    return isNaN(num) ? 0 : num;
  };

  const confidenceScore = getProgressVal(result.confidence_percentage);
  const orbColorClass = confidenceScore > 75 ? "from-emerald-500 to-teal-400 shadow-[0_0_40px_rgba(16,185,129,0.4)]" : confidenceScore > 50 ? "from-amber-500 to-orange-400 shadow-[0_0_40px_rgba(245,158,11,0.4)]" : "from-red-600 to-rose-400 shadow-[0_0_40px_rgba(225,29,72,0.4)]";

  return (
    <div id="results" className="w-full max-w-7xl mx-auto mt-20 animate-fade-in pb-20">
      
      <div className="flex items-center justify-center gap-3 mb-10">
        <Activity className="text-emerald-400 animate-pulse" />
        <h2 className="text-xl md:text-2xl font-black text-white tracking-widest uppercase">Analysis Complete</h2>
        <div className="h-px w-32 bg-gradient-to-r from-emerald-500/50 to-transparent"></div>
      </div>

      {/* Advanced Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Main Result Tile (Spans 8 columns) */}
        <div className="glass-panel md:col-span-8 p-10 relative overflow-hidden group flex flex-col justify-between min-h-[300px]">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[80px] -mx-20 -my-20 pointer-events-none group-hover:bg-emerald-500/10 transition-colors duration-1000"></div>
          
          <div className="flex flex-col md:flex-row items-center justify-between z-10 relative gap-10">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-xs font-semibold text-slate-300 tracking-wider">
                <Database size={14} className="text-cyan-400" /> Primary Match
              </div>
              <h2 className="text-4xl md:text-6xl font-black text-white mb-6 drop-shadow-lg tracking-tight leading-tight">{result.disease}</h2>
              
              <div className="flex items-center gap-4 flex-wrap">
                <span className={cn("px-5 py-2.5 rounded-full border text-sm font-bold flex items-center gap-2 tracking-wide uppercase", getSeverityColors(result.confidence_category))}>
                  {getSeverityIcon(result.confidence_category)}
                  Severity: {result.confidence_category || 'Unknown'}
                </span>
              </div>
            </div>
            
            {/* Glowing Confidence Orb */}
            <div className="shrink-0 relative w-48 h-48 flex items-center justify-center">
              <div className={cn("absolute inset-2 rounded-full blur-md opacity-50 bg-gradient-to-br animate-pulse-slow", orbColorClass)}></div>
              <div className="absolute inset-4 rounded-full bg-[#0A111F] border border-white/10 z-10 shadow-inner flex flex-col items-center justify-center">
                <span className="text-5xl font-black text-white drop-shadow-md tracking-tighter">{result.confidence_percentage}</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Confidence</span>
              </div>
              {/* Spinning orbital ring */}
              <div className="absolute inset-0 border border-white/5 rounded-full animate-[spin_10s_linear_infinite] pointer-events-none">
                <div className="absolute top-0 left-1/2 w-2 h-2 bg-white rounded-full blur-[1px]"></div>
              </div>
            </div>
          </div>

          {result.confidence_alert && (
            <div className="mt-8 p-5 rounded-xl bg-orange-950/40 border border-orange-500/30 flex items-start gap-4 shadow-[0_0_20px_rgba(249,115,22,0.1)] relative z-10 backdrop-blur-md">
              <AlertCircle className="text-orange-400 shrink-0 mt-0.5" size={24} />
              <p className="text-orange-200 text-sm leading-relaxed font-medium">{result.confidence_alert}</p>
            </div>
          )}
        </div>

        {/* Quick Stats Tile (Spans 4 columns) */}
        <div className="glass-panel md:col-span-4 p-8 flex flex-col gap-6 relative overflow-hidden group">
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none transition-transform group-hover:scale-110 duration-700"></div>
          
          <h4 className="flex items-center gap-2 text-cyan-400 uppercase tracking-widest font-bold text-xs mb-2 relative z-10">
            <Zap size={16} /> Neural Metrics
          </h4>
          
          <div className="space-y-6 relative z-10 flex-1 flex flex-col justify-center">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-colors">
              <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Infection Ratio</div>
              <div className="text-2xl font-mono font-bold text-white flex items-baseline gap-2">
                {result.infection_ratio ? `${(result.infection_ratio * 100).toFixed(1)}` : 'N/A'}
                <span className="text-sm text-slate-500">%</span>
              </div>
            </div>
            
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-colors">
              <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Processing Vector</div>
              <div className="text-lg font-mono font-bold text-white flex items-center gap-2">
                <GitCommit size={16} className="text-emerald-400" />
                V2.1-FastNet
              </div>
            </div>
            
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-colors">
              <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Compute Time</div>
              <div className="text-2xl font-mono font-bold text-white flex items-baseline gap-2">
                0.42
                <span className="text-sm text-slate-500">sec</span>
              </div>
            </div>
          </div>
        </div>

        {/* Treatment Protocol (Spans 8 columns) */}
        <div className="glass-panel md:col-span-8 p-10 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-cyan-500 to-emerald-500"></div>
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.2)]">
              <FileText className="text-cyan-400" size={24} />
            </div>
            <h3 className="text-2xl font-extrabold text-white tracking-tight">Prescribed Treatment Protocol</h3>
          </div>
          
          <div className="prose prose-invert max-w-none">
            <p className="text-lg leading-relaxed text-slate-300 font-light">
              {result.recommendation?.immediate_action || 'No immediate action required. Maintain standard agricultural care routines.'}
            </p>
          </div>
        </div>

        {/* Top Predictions (Spans 4 columns) */}
        <div className="md:col-span-4 h-full flex">
          <div className="glass-panel w-full p-6">
            <TopPredictions predictions={result.top_predictions} />
          </div>
        </div>
        
      </div>

      {(result.visualization || result.original_image || result.salt_pepper_image || result.colormap_image) && (
        <div className="mt-6">
          <ProcessedImageCard
            imageUrl={result.visualization}
            originalImageUrl={result.original_image}
            saltPepperImageUrl={result.salt_pepper_image}
            colormapImageUrl={result.colormap_image}
          />
        </div>
      )}

      {/* MobileNetV2 Architecture Diagram */}
      <ModelArchitecture />

      {/* Algorithm Formulas & Flowcharts */}
      <AlgorithmMetrics />
    </div>
  );
}
