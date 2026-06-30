import React from 'react';
import { ArrowDown, ShieldCheck, Zap, Activity, Scan, Network } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LandingSection({ onScrollToUpload }) {
  
  // Framer Motion Variants for Staggered Animations
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1,
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { type: 'spring', stiffness: 100, damping: 20 } 
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col items-center text-center py-16 px-4 relative z-10 w-full"
    >
      {/* Bioluminescent floating orbs behind text */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none animate-pulse-slow"></div>
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none animate-float-slow" style={{ animationDelay: '2s' }}></div>

      <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-emerald-500/30 dark:border-emerald-500/30 bg-emerald-100 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 mb-10 shadow-[0_0_20px_rgba(16,185,129,0.15)] backdrop-blur-md">
        <Activity size={18} className="animate-pulse" />
        <span className="text-sm font-bold tracking-widest uppercase">PlantLife AI Engine v2.0</span>
      </motion.div>
      
      <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-6 relative">
        <span className="text-slate-900 dark:text-white drop-shadow-lg transition-colors">Identify Pathogens</span>
        <br />
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-500 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400 text-glow">
          At Neural Speed
        </span>
      </motion.h1>
      
      <motion.p variants={itemVariants} className="max-w-2xl text-lg md:text-xl text-slate-600 dark:text-slate-300 mb-12 leading-relaxed font-light transition-colors">
        Leverage deep convolutional neural networks to <span className="text-slate-900 dark:text-white font-medium transition-colors">diagnose crop diseases instantly</span>. Upload a leaf scan and our system provides immediate multi-layer biological analysis.
      </motion.p>
      
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-6 mb-32 relative">
        <div className="absolute inset-0 bg-emerald-500/10 dark:bg-emerald-500/20 blur-3xl rounded-full scale-150"></div>
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onScrollToUpload}
          className="relative px-12 py-5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 overflow-hidden text-white rounded-full font-bold text-lg shadow-[0_0_20px_rgba(16,185,129,0.3)] dark:shadow-[0_0_40px_rgba(16,185,129,0.4)] flex items-center justify-center gap-3 border border-white/20 group cursor-pointer"
        >
          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out z-0"></div>
          <span className="relative z-10 flex items-center gap-2 drop-shadow-md">
            Initialize Scanner
            <ArrowDown className="group-hover:translate-y-1 transition-transform" size={22} />
          </span>
        </motion.button>
      </motion.div>
      
      {/* Premium Bento/Grid Feature Cards */}
      <motion.div 
        variants={containerVariants}
        // This causes the children to animate when they come into view if we use whileInView, but since they are high up we just animate immediately
        className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-6xl relative z-10"
      >
        <FeatureCard 
          icon={<Scan className="text-cyan-500 dark:text-cyan-400" size={32} />}
          title="Micro-Analysis"
          description="High-fidelity visual parsing detects cellular-level decay before symptoms spread."
          glowColor="rgba(6,182,212,0.15)"
        />
        <FeatureCard 
          icon={<Network className="text-emerald-500 dark:text-emerald-400" size={32} />}
          title="Neural Processing"
          description="Processed through 50+ layers of our proprietary biological classification model."
          glowColor="rgba(16,185,129,0.15)"
          featured={true}
        />
        <FeatureCard 
          icon={<ShieldCheck className="text-teal-500 dark:text-teal-400" size={32} />}
          title="Treatment Index"
          description="Immediate access to a vast database of localized pathogen remedies."
          glowColor="rgba(20,184,166,0.15)"
        />
      </motion.div>
    </motion.div>
  );
}

function FeatureCard({ icon, title, description, glowColor, featured = false }) {
  return (
    <motion.div 
      variants={{
        hidden: { opacity: 0, y: 50 },
        visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
      }}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      className={`glass-card p-10 flex flex-col items-start group relative border transition-colors ${
        featured ? 'border-emerald-300 dark:border-emerald-500/30' : 'border-slate-200 dark:border-white/5'
      }`}
      style={{ '--hover-glow': glowColor }}
    >
      {/* Hover glow effect background */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" style={{ background: `radial-gradient(circle at 50% 0%, ${glowColor}, transparent 70%)` }}></div>
      
      <div className="w-16 h-16 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 relative overflow-hidden shrink-0 shadow-[0_0_15px_rgba(0,0,0,0.05)] dark:shadow-lg">
        {icon}
      </div>
      
      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 tracking-tight group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">{title}</h3>
      <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-light text-left text-lg transition-colors">{description}</p>
    </motion.div>
  );
}
