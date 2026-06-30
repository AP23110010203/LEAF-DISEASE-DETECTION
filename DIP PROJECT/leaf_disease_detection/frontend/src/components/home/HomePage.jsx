import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scan, ShieldCheck, Activity, BrainCircuit, Microscope, ArrowRight, UploadCloud, FileSearch, CheckCircle, X, Globe } from 'lucide-react';

const galleryImages = [
  {
    id: 1,
    url: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    type: 'Healthy',
    condition: 'Optimal Apple Leaf',
    color: 'bg-emerald-500',
    description: 'No pathogens detected. Cellular structure appears highly intact with optimal chlorophyll distribution. The leaf exhibits strong veins and zero lesions.',
    confidence: '99.8%',
    processingTime: '0.42s'
  },
  {
    id: 2,
    url: 'https://images.unsplash.com/photo-1622383563227-04401ab4e5ea?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    type: 'Diseased',
    condition: 'Early Blight Detected',
    color: 'bg-amber-500',
    description: 'Alternaria solani spores identified. Notice the concentric rings within the brown lesions indicating early stage transmission. Immediate fungicide application recommended.',
    confidence: '98.5%',
    processingTime: '0.51s'
  },
  {
    id: 3,
    url: 'https://images.pexels.com/photos/1072824/pexels-photo-1072824.jpeg?auto=compress&cs=tinysrgb&w=800',
    type: 'Healthy',
    condition: 'Pristine Tomato Leaf',
    color: 'bg-emerald-500',
    description: 'Scan indicates a healthy tomato leaf state. Stomata density is nominal and there are no signs of fungal or bacterial encroachment across the visual dataset.',
    confidence: '99.1%',
    processingTime: '0.38s'
  },
  {
    id: 4,
    url: 'https://images.pexels.com/photos/1105019/pexels-photo-1105019.jpeg?auto=compress&cs=tinysrgb&w=800',
    type: 'Diseased',
    condition: 'Powdery Mildew Risk',
    color: 'bg-red-500',
    description: 'Critical white powdery fungal spread detected (Podosphaera xanthii). The infection is actively suppressing photosynthesis. Requires urgent sulfur-based treatment protocol.',
    confidence: '97.4%',
    processingTime: '0.64s'
  }
];

export default function HomePage({ onStartApp }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentLang, setCurrentLang] = useState('en');

  useEffect(() => {
    // Only add if it doesn't exist
    if (!document.getElementById('google-translate-script')) {
      window.googleTranslateElementInit = () => {
        if (window.google && window.google.translate) {
          new window.google.translate.TranslateElement(
            { 
              pageLanguage: 'en', 
              includedLanguages: 'hi,te,ta,kn,ml,mr,gu,bn,pa,or,en', 
              autoDisplay: false
            },
            'google_translate_element'
          );
        }
      };

      const addScript = document.createElement('script');
      addScript.setAttribute('src', '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit');
      addScript.setAttribute('id', 'google-translate-script');
      document.body.appendChild(addScript);
    }
  }, []);

  const handleLanguageChange = (e) => {
    const langCode = e.target.value;
    setCurrentLang(langCode);
    const select = document.querySelector('.goog-te-combo');
    if (select) {
      select.value = langCode;
      select.dispatchEvent(new Event('change'));
    }
  };

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'Hindi (हिंदी)' },
    { code: 'te', name: 'Telugu (తెలుగు)' },
    { code: 'ta', name: 'Tamil (தமிழ்)' },
    { code: 'kn', name: 'Kannada (ಕನ್ನಡ)' },
    { code: 'ml', name: 'Malayalam (മലയാളം)' },
    { code: 'mr', name: 'Marathi (मराठी)' },
    { code: 'gu', name: 'Gujarati (ગુજરાતી)' },
    { code: 'bn', name: 'Bengali (বাংলা)' },
    { code: 'pa', name: 'Punjabi (ਪੰਜਾਬੀ)' },
    { code: 'or', name: 'Odia (ଓଡ଼ିଆ)' },
  ];

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 80, damping: 20 } }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#050B14] text-slate-900 dark:text-slate-100 font-quicksand selection:bg-emerald-500/30 font-light overflow-x-hidden">
      
      {/* Hidden Translate div */}
      <div id="google_translate_element" className="fixed opacity-0 pointer-events-none -z-50"></div>

      {/* Language Selector */}
      <div className="absolute top-6 right-6 z-50 flex items-center gap-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-full border border-slate-300 dark:border-slate-700 shadow-sm notranslate">
        <Globe size={18} className="text-emerald-500" />
        <select 
          value={currentLang}
          onChange={handleLanguageChange}
          className="bg-transparent border-none outline-none text-sm font-semibold cursor-pointer text-slate-800 dark:text-slate-100 pr-2"
        >
          {languages.map(lang => (
            <option key={lang.code} value={lang.code} className="text-slate-900">{lang.name}</option>
          ))}
        </select>
      </div>

      {/* 1. Hero / Introduction Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 overflow-hidden pt-20 pb-32">
        {/* Animated Background Elements */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-[120px] pointer-events-none animate-pulse-slow"></div>
        <div className="absolute top-1/3 right-1/4 w-[28rem] h-[28rem] bg-cyan-500/20 rounded-full blur-[120px] pointer-events-none animate-float-slow" style={{ animationDelay: '1s' }}></div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative z-10 max-w-5xl mx-auto flex flex-col items-center">
          
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-emerald-500/30 bg-emerald-100/50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 mb-8 backdrop-blur-md shadow-sm">
            <BrainCircuit size={20} className="animate-pulse" />
            <span className="text-sm font-bold tracking-widest uppercase font-orbitron">AI-Powered Agriculture</span>
          </motion.div>
          
          <motion.h1 variants={itemVariants} className="text-5xl md:text-8xl font-bold tracking-tight mb-8 font-orbitron leading-tight">
            <span className="text-slate-900 dark:text-white drop-shadow-xl">Leaf Disease</span>
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500">
              Detection Matrix
            </span>
          </motion.h1>
          
          <motion.p variants={itemVariants} className="max-w-3xl text-lg md:text-2xl text-slate-600 dark:text-slate-300 mb-12 leading-relaxed">
            Harnessing advanced Convolutional Neural Networks to identify crop pathogens with pinpoint accuracy. Upload a scan and stabilize your harvest instantly.
          </motion.p>
          
          <motion.div variants={itemVariants}>
            <button 
              onClick={onStartApp}
              className="group relative px-10 py-5 bg-gradient-to-r from-emerald-600 to-cyan-600 overflow-hidden text-white rounded-full font-bold text-xl shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_50px_rgba(16,185,129,0.5)] transition-all flex items-center justify-center gap-4 cursor-pointer hover:scale-105 active:scale-95"
            >
              <div className="absolute inset-0 w-full h-full bg-white/20 -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-out z-0"></div>
              <span className="relative z-10 flex items-center gap-2 font-orbitron tracking-wide">
                Start Detection <ArrowRight className="group-hover:translate-x-2 transition-transform" />
              </span>
            </button>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 1 }} className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center text-slate-500">
          <span className="text-sm tracking-widest uppercase mb-2">Discover</span>
          <div className="w-1 h-12 bg-slate-300 dark:bg-slate-800 rounded-full overflow-hidden">
            <motion.div animate={{ y: [0, 50, 0] }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="w-full h-1/2 bg-emerald-500 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* 2. Uses of the App Section */}
      <section className="py-24 px-4 relative z-10 bg-white/50 dark:bg-black/20 border-y border-slate-200 dark:border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold font-orbitron mb-6">Core Capabilities</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">Our AI engine integrates seamlessly into your workflow to provide comprehensive biological analysis.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Scan size={40} className="text-emerald-500" />}
              title="Early Detection"
              desc="Identify diseases at their onset before symptoms become irreversible, safeguarding your total yield."
            />
            <FeatureCard 
              icon={<Microscope size={40} className="text-cyan-500" />}
              title="Accurate Diagnosis"
              desc="Deep-learning algorithms classify across dozens of pathogens with enterprise-grade precision."
            />
            <FeatureCard 
              icon={<ShieldCheck size={40} className="text-teal-500" />}
              title="Treatment Plans"
              desc="Receive robust, actionable eco-friendly treatment recommendations immediately after diagnosis."
            />
          </div>
        </div>
      </section>

      {/* 3. About / How It Works Section */}
      <section className="py-24 px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold font-orbitron mb-6">How It Works</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">A streamlined, four-step process turning raw visual data into actionable agricultural intelligence.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            {/* Connecting lines for desktop */}
            <div className="hidden md:block absolute top-1/2 left-[10%] right-[10%] h-1 bg-gradient-to-r from-emerald-500/20 via-cyan-500/20 to-teal-500/20 -translate-y-1/2 z-0"></div>

            <StepCard step="01" icon={<UploadCloud size={32} />} title="Upload Scan" desc="Provide a clear image of the affected leaf." delay={0.1} />
            <StepCard step="02" icon={<Activity size={32} />} title="AI Analyzes" desc="Neural network parses cellular patterns." delay={0.2} />
            <StepCard step="03" icon={<FileSearch size={32} />} title="Identify Focus" desc="Matches pathogen signature in database." delay={0.3} />
            <StepCard step="04" icon={<CheckCircle size={32} />} title="Remedy Given" desc="Receive comprehensive treatment steps." delay={0.4} />
          </div>
        </div>
      </section>

      {/* 3.5 Gallery Section */}
      <section className="py-24 px-4 relative z-10 bg-slate-100/50 dark:bg-black/40 border-y border-slate-200 dark:border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold font-orbitron mb-6">Visual Intelligence Database</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">Explore our high-fidelity sample gallery. Our neural network processes cellular decay patterns to render accurate diagnostics.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {galleryImages.map((img) => (
              <motion.div 
                key={img.id}
                whileHover={{ scale: 1.03, y: -5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedImage(img)}
                className="group relative cursor-pointer rounded-3xl overflow-hidden shadow-lg aspect-[4/5] bg-slate-200 dark:bg-slate-800"
              >
                <img src={img.url} alt={img.condition} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"></div>
                
                {/* Overlay details */}
                <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                  <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold text-white mb-3 ${img.color}`}>
                    {img.type}
                  </div>
                  <h3 className="text-white text-xl font-bold font-orbitron">{img.condition}</h3>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Action / Next Page Footer */}
      <section className="py-32 px-4 relative flex flex-col items-center text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-emerald-900/10 dark:to-emerald-900/30"></div>
        <div className="relative z-10 max-w-3xl">
          <h2 className="text-4xl md:text-6xl font-bold font-orbitron mb-8 drop-shadow-md">Ready to secure your crop?</h2>
          <p className="text-xl mb-12 text-slate-600 dark:text-slate-300">Proceed to the main dashboard to initialize the scanner.</p>
          
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onStartApp}
            className="px-12 py-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full font-bold text-2xl font-orbitron shadow-2xl hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] transition-all flex items-center gap-4 mx-auto"
          >
            Enter Workspace <ArrowRight size={28} />
          </motion.button>
        </div>
      </section>

      {/* Lightbox / Advanced Preview Overlay */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 cursor-zoom-out"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row border border-white/10"
            >
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-emerald-500 transition-colors"
              >
                <X size={20} />
              </button>
              
              <div className="md:w-2/3 h-[50vh] md:h-[70vh] bg-black">
                <img src={selectedImage.url} alt={selectedImage.condition} className="w-full h-full object-contain" />
              </div>
              
              <div className="md:w-1/3 p-8 flex flex-col justify-center">
                <div className={`inline-flex px-4 py-1.5 rounded-full text-sm font-bold text-white mb-6 w-max ${selectedImage.color}`}>
                  Scanner: {selectedImage.type}
                </div>
                <h3 className="text-3xl font-bold text-white mb-4 font-orbitron">{selectedImage.condition}</h3>
                <p className="text-slate-400 mb-8 leading-relaxed">
                  {selectedImage.description}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                    <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">Confidence</div>
                    <div className="text-emerald-400 font-bold font-orbitron text-xl">{selectedImage.confidence}</div>
                  </div>
                  <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                    <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">Processing Time</div>
                    <div className="text-cyan-400 font-bold font-orbitron text-xl">{selectedImage.processingTime}</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <motion.div 
      whileHover={{ y: -10 }}
      className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 p-10 rounded-3xl shadow-xl hover:shadow-2xl transition-all group"
    >
      <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-inner">
        {icon}
      </div>
      <h3 className="text-2xl font-bold mb-4 font-orbitron text-slate-800 dark:text-slate-100">{title}</h3>
      <p className="text-slate-600 dark:text-slate-400 font-medium leading-relaxed">{desc}</p>
    </motion.div>
  );
}

function StepCard({ step, icon, title, desc, delay }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: delay, duration: 0.5 }}
      className="relative z-10 flex flex-col items-center text-center bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-lg border border-slate-100 dark:border-slate-700"
    >
      <div className="text-emerald-500/20 font-orbitron text-6xl font-black absolute top-4 right-4 pointer-events-none">{step}</div>
      <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mb-6 shadow-md">
        {icon}
      </div>
      <h4 className="text-xl font-bold mb-3 font-orbitron">{title}</h4>
      <p className="text-slate-600 dark:text-slate-400 text-sm">{desc}</p>
    </motion.div>
  );
}
