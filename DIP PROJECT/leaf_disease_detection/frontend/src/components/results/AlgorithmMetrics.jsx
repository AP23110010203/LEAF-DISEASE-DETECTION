import React, { useState } from 'react';
import { FlaskConical, GitBranch, Brain, Sigma, BarChart2, FileText } from 'lucide-react';

// ── Palette ────────────────────────────────────────────────────────────────
const NODE = {
  input:  'bg-teal-400   text-white  border-teal-500',
  proc:   'bg-sky-400    text-white  border-sky-600',
  algo:   'bg-amber-400  text-white  border-amber-600',
  model:  'bg-blue-600   text-white  border-blue-800',
  result: 'bg-emerald-400 text-white border-emerald-600',
  split:  'bg-sky-200    text-sky-900 border-sky-400',
};

// ── FlowNode shapes ────────────────────────────────────────────────────────
function Oval({ label, sub, type = 'input' }) {
  return (
    <div className={`rounded-full px-6 py-2 border-2 text-center text-xs font-bold shadow-md ${NODE[type]}`}>
      {label}
      {sub && <div className="text-[9px] font-normal opacity-80">{sub}</div>}
    </div>
  );
}
function Rect({ label, sub, type = 'proc' }) {
  return (
    <div className={`rounded-lg px-5 py-2 border-2 text-center text-xs font-bold shadow-md w-44 ${NODE[type]}`}>
      {label}
      {sub && <div className="text-[9px] font-normal opacity-80">{sub}</div>}
    </div>
  );
}
function Arrow({ label } = {}) {
  return (
    <div className="flex flex-col items-center">
      <div className="w-px h-5 bg-slate-500" />
      {label && <span className="text-[9px] text-slate-400 -mt-1 mb-0.5">{label}</span>}
      <div className="w-0 h-0" style={{
        borderLeft:'5px solid transparent', borderRight:'5px solid transparent', borderTop:'7px solid #64748b'
      }} />
    </div>
  );
}
function HLine() {
  return <div className="h-px bg-slate-500 w-full" />;
}

// ── KNN Flowchart ──────────────────────────────────────────────────────────
function KNNFlow() {
  return (
    <div className="flex flex-col items-center gap-0 py-2">
      <Oval  label="Input (Dataset)" type="input" />
      <Arrow />
      <Rect  label="Resize the Image" type="proc" />
      <Arrow />
      <Rect  label="Extract HOG Features" type="proc" />
      <Arrow />
      <Rect  label="Split the Data" sub="Training set & Test set" type="proc" />
      <Arrow />
      {/* Branch: Training + Test */}
      <div className="flex items-start gap-6 w-full justify-center">
        <div className="flex flex-col items-center gap-0 mt-0">
          <Arrow />
          <Rect label="Training Set" type="split" />
        </div>
        <div className="flex flex-col items-center gap-0 mt-0">
          <Arrow />
          <Rect label="Test Set" type="split" />
        </div>
      </div>
      {/* Both feed to Algorithm */}
      <div className="flex items-end gap-6 w-full justify-center mb-0">
        <div className="flex flex-col items-end w-24">
          <div className="w-px h-5 bg-slate-500 ml-auto mr-3" />
          <HLine />
        </div>
        <div className="w-px h-5 bg-slate-500" />
        <div className="flex flex-col items-start w-24">
          <div className="w-px h-5 bg-slate-500 mr-auto ml-3" />
          <HLine />
        </div>
      </div>
      <div className="w-px h-3 bg-slate-500" />
      <div className="w-0 h-0" style={{borderLeft:'5px solid transparent',borderRight:'5px solid transparent',borderTop:'7px solid #64748b'}} />
      <Oval  label="KNN Algorithm" sub="k-Nearest Neighbours" type="algo" />
      <Arrow />
      <Rect  label="Model" sub="Image Classifier" type="model" />
      <Arrow />
      <Oval  label="Results / Accuracy" type="result" />
    </div>
  );
}

// ── SVM Flowchart ──────────────────────────────────────────────────────────
function SVMFlow() {
  return (
    <div className="flex flex-col items-center gap-0 py-2">
      <Oval  label="Input (Dataset)" type="input" />
      <Arrow />
      <Rect  label="Pre-processing" sub="Resize, Normalize" type="proc" />
      <Arrow />
      <Rect  label="Feature Extraction" sub="HOG / Colour Hist." type="proc" />
      <Arrow />
      <Rect  label="Split the Data" sub="Training set & Test set" type="proc" />
      <Arrow />
      <div className="flex items-start gap-6 w-full justify-center">
        <div className="flex flex-col items-center gap-0"><Arrow /><Rect label="Training Set" type="split" /></div>
        <div className="flex flex-col items-center gap-0"><Arrow /><Rect label="Test Set"     type="split" /></div>
      </div>
      <div className="flex items-end gap-6 w-full justify-center mb-0">
        <div className="flex flex-col items-end w-24"><div className="w-px h-5 bg-slate-500 ml-auto mr-3" /><HLine /></div>
        <div className="w-px h-5 bg-slate-500" />
        <div className="flex flex-col items-start w-24"><div className="w-px h-5 bg-slate-500 mr-auto ml-3" /><HLine /></div>
      </div>
      <div className="w-px h-3 bg-slate-500" />
      <div className="w-0 h-0" style={{borderLeft:'5px solid transparent',borderRight:'5px solid transparent',borderTop:'7px solid #64748b'}} />
      <Oval  label="SVM Algorithm" sub="Kernel: RBF / Linear" type="algo" />
      <Arrow />
      <Rect  label="SVM Model" sub="Hyperplane Classifier" type="model" />
      <Arrow />
      <Oval  label="Results / Accuracy" type="result" />
    </div>
  );
}

// ── CNN Flowchart ──────────────────────────────────────────────────────────
function CNNFlow() {
  return (
    <div className="flex flex-col items-center gap-0 py-2">
      <Oval  label="Input (Dataset)" type="input" />
      <Arrow />
      {/* Parallel: Data Analysis + Image Segmentation */}
      <div className="flex items-start gap-4 w-full justify-center">
        <Rect label="Data Analysis"     type="proc" />
        <Rect label="Image Segmentation" type="proc" />
      </div>
      <Arrow />
      <Rect  label="Data Preparation" sub="Augmentation & Splitting" type="proc" />
      <Arrow />
      <div className="flex items-start gap-6 w-full justify-center">
        <div className="flex flex-col items-center gap-0"><Arrow /><Rect label="Training Set" type="split" /></div>
        <div className="flex flex-col items-center gap-0"><Arrow /><Rect label="Test Set"     type="split" /></div>
      </div>
      <div className="flex items-end gap-6 w-full justify-center mb-0">
        <div className="flex flex-col items-end w-24"><div className="w-px h-5 bg-slate-500 ml-auto mr-3" /><HLine /></div>
        <div className="w-px h-5 bg-slate-500" />
        <div className="flex flex-col items-start w-24"><div className="w-px h-5 bg-slate-500 mr-auto ml-3" /><HLine /></div>
      </div>
      <div className="w-px h-3 bg-slate-500" />
      <div className="w-0 h-0" style={{borderLeft:'5px solid transparent',borderRight:'5px solid transparent',borderTop:'7px solid #64748b'}} />
      <Oval  label="CNN Algorithm" sub="MobileNetV2 Backbone" type="algo" />
      <Arrow />
      <Rect  label="CNN Model" sub="Conv → Pool → Dense" type="model" />
      <Arrow />
      <Oval  label="Results / Accuracy" type="result" />
    </div>
  );
}

// ── Confusion Matrix visual ────────────────────────────────────────────────
function ConfusionMatrixVisual() {
  return (
    <div className="rounded-xl border border-teal-500/30 bg-teal-500/5 p-4">
      <div className="text-xs font-black uppercase tracking-widest text-teal-300 mb-3">Confusion Matrix</div>
      <div className="font-mono text-xs bg-black/30 rounded-lg p-3 mb-2 overflow-x-auto">
        <table className="w-full text-center border-collapse">
          <thead>
            <tr>
              <th className="p-1 text-slate-500 text-[10px]"></th>
              <th className="p-1 text-slate-400 text-[10px]">Predicted +</th>
              <th className="p-1 text-slate-400 text-[10px]">Predicted −</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-1 text-slate-400 text-[10px] font-bold">Actual +</td>
              <td className="p-2 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold rounded">TP</td>
              <td className="p-2 bg-rose-500/20 border border-rose-500/30 text-rose-300 font-bold rounded">FN</td>
            </tr>
            <tr>
              <td className="p-1 text-slate-400 text-[10px] font-bold">Actual −</td>
              <td className="p-2 bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold rounded">FP</td>
              <td className="p-2 bg-sky-500/20 border border-sky-500/30 text-sky-300 font-bold rounded">TN</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400">
        <div><span className="text-emerald-400 font-bold">TP</span> — True Positive: Correctly detected disease</div>
        <div><span className="text-rose-400 font-bold">FN</span> — False Negative: Missed disease (Type II)</div>
        <div><span className="text-amber-400 font-bold">FP</span> — False Positive: Healthy flagged as sick (Type I)</div>
        <div><span className="text-sky-400 font-bold">TN</span> — True Negative: Correctly identified healthy</div>
      </div>
    </div>
  );
}

// ── Formula section ────────────────────────────────────────────────────────
function FormulasSection() {
  // Sourced from model.py line 160:
  // metrics=['accuracy', keras.metrics.Precision(), keras.metrics.Recall()]
  // F1 and Specificity are derived post-evaluation

  const metrics = [
    {
      title: 'Accuracy',
      source: 'model.compile(metrics=["accuracy"])',
      formula: 'Accuracy = (TP + TN) / (TP + TN + FP + FN)',
      lines: [
        'For multi-class (15 classes):',
        'Accuracy = Correctly classified samples / Total samples',
        'Computed by Keras via categorical_crossentropy output',
      ],
      color: { bg:'bg-sky-500/10', border:'border-sky-500/30', text:'text-sky-300' }
    },
    {
      title: 'Precision',
      source: 'keras.metrics.Precision()  ← model.py:160',
      formula: 'Precision = TP / (TP + FP)',
      lines: [
        'Per class (one-vs-rest), then macro-averaged across 15 classes.',
        'Answers: Of all predicted diseased, how many truly are?',
        'High precision → fewer false alarms',
      ],
      color: { bg:'bg-violet-500/10', border:'border-violet-500/30', text:'text-violet-300' }
    },
    {
      title: 'Recall  (Sensitivity)',
      source: 'keras.metrics.Recall()  ← model.py:160',
      formula: 'Recall = TP / (TP + FN)',
      lines: [
        'Per class (one-vs-rest), then macro-averaged across 15 classes.',
        'Answers: Of all actual diseases, how many were detected?',
        'High recall → fewer missed infections',
      ],
      color: { bg:'bg-emerald-500/10', border:'border-emerald-500/30', text:'text-emerald-300' }
    },
    {
      title: 'F1 Score  (Derived)',
      source: 'Derived from Precision & Recall post-evaluation',
      formula: 'F1 = 2 × Precision × Recall / (Precision + Recall)',
      lines: [
        'Harmonic mean — penalises extreme imbalance between P and R.',
        'F1 = 1.0 is perfect; F1 = 0 if either P or R = 0.',
        'Used when class distribution is unequal (PlantVillage has 15 classes).',
      ],
      color: { bg:'bg-amber-500/10', border:'border-amber-500/30', text:'text-amber-300' }
    },
    {
      title: 'Specificity  (Derived)',
      source: 'Derived from confusion matrix per class',
      formula: 'Specificity = TN / (TN + FP)',
      lines: [
        'True Negative Rate — how well healthy leaves are identified.',
        'Complement of False Positive Rate: Specificity = 1 − FPR.',
        'Critical for avoiding unnecessary treatment recommendations.',
      ],
      color: { bg:'bg-rose-500/10', border:'border-rose-500/30', text:'text-rose-300' }
    },
    {
      title: 'Categorical Cross-Entropy Loss',
      source: 'loss="categorical_crossentropy"  ← model.py:159',
      formula: 'L = −Σᵢ yᵢ · log(ŷᵢ)',
      lines: [
        'yᵢ = one-hot ground truth label for class i',
        'ŷᵢ = softmax predicted probability for class i',
        'Minimised by Adam optimiser during training (lr=1e-4 → 1e-5)',
      ],
      color: { bg:'bg-teal-500/10', border:'border-teal-500/30', text:'text-teal-300' }
    },
  ];

  return (
    <div className="space-y-6">
      {/* Source banner */}
      <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-4 flex items-start gap-3">
        <div className="w-6 h-6 rounded-full bg-violet-500/20 border border-violet-500/40 flex items-center justify-center shrink-0 mt-0.5">
          <span className="text-violet-400 text-[10px] font-bold">src</span>
        </div>
        <div className="text-[11px] text-slate-400 leading-relaxed">
          All metrics are sourced from <span className="font-mono text-slate-300">models/model.py</span> — compiled at line 160:
          <div className="mt-2 font-mono bg-black/40 rounded-lg px-3 py-2 text-[10px] text-emerald-300">
            self.model.compile(optimizer=Adam(lr=1e-4), loss='categorical_crossentropy',
            {'  '}metrics=['accuracy', keras.metrics.Precision(), keras.metrics.Recall()])
          </div>
          F1 Score and Specificity are <span className="text-amber-300">derived post-evaluation</span> from Precision, Recall, and the confusion matrix.
        </div>
      </div>

      {/* Confusion matrix visual */}
      <ConfusionMatrixVisual />

      {/* Metric cards */}
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
          <BarChart2 size={12} className="text-sky-400" /> Metric Formulas — As Used in This Model
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {metrics.map(m => (
            <div key={m.title} className={`rounded-xl border p-4 ${m.color.bg} ${m.color.border} hover:-translate-y-0.5 transition-transform flex flex-col gap-2`}>
              <div className={`text-xs font-black uppercase tracking-widest ${m.color.text}`}>{m.title}</div>
              {/* Source annotation */}
              <div className="text-[9px] font-mono text-slate-500 bg-black/20 rounded px-2 py-1 border border-white/5 truncate" title={m.source}>
                ↳ {m.source}
              </div>
              {/* Formula box */}
              <div className="font-mono text-white text-xs bg-black/40 rounded-lg px-3 py-2 text-center leading-relaxed border border-white/5">
                {m.formula}
              </div>
              {/* Explanation lines */}
              <ul className="space-y-1">
                {m.lines.map((l, i) => (
                  <li key={i} className="text-[10px] text-slate-400 flex gap-1.5">
                    <span className={`shrink-0 ${m.color.text}`}>›</span> {l}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Quick-reference table */}
      <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4 overflow-x-auto">
        <p className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-3 flex items-center gap-2">
          <Sigma size={12} className="text-amber-400" /> Quick Reference — All Formulas
        </p>
        <table className="w-full text-[11px]">
          <thead>
            <tr className="border-b border-white/10 text-slate-500">
              <th className="pb-2 text-left font-bold">Metric</th>
              <th className="pb-2 text-left font-bold font-mono">Formula</th>
              <th className="pb-2 text-left font-bold">Ideal Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {[
              ['Accuracy',      'TP + TN) / (TP+TN+FP+FN)', '1.0 (100%)'],
              ['Precision',     'TP / (TP + FP)',             '1.0'],
              ['Recall',        'TP / (TP + FN)',             '1.0'],
              ['F1 Score',      '2·P·R / (P + R)',            '1.0'],
              ['Specificity',   'TN / (TN + FP)',             '1.0'],
              ['Loss (CE)',     '−Σ yᵢ·log(ŷᵢ)',             '0.0'],
            ].map(([metric, formula, ideal]) => (
              <tr key={metric} className="hover:bg-white/5 transition-colors">
                <td className="py-2 font-bold text-slate-300">{metric}</td>
                <td className="py-2 font-mono text-emerald-300">{formula}</td>
                <td className="py-2 text-amber-400 font-bold">{ideal}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


// ── Algorithm Roles section ────────────────────────────────────────────────
function AlgorithmRolesSection() {
  return (
    <div className="space-y-6">
      {/* CNN Role */}
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <Brain className="text-emerald-400" size={24} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-emerald-300 uppercase tracking-wider">Convolutional Neural Network (CNN)</h4>
            <p className="text-[10px] text-emerald-500/80 font-mono">Primary Classifier & Feature Extractor</p>
          </div>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed mb-3">
          In this project, the CNN (specifically the MobileNetV2 architecture) serves as the primary deep learning engine for leaf disease detection. It excels at automatically learning spatial hierarchies of features directly from raw leaf images.
        </p>
        <ul className="space-y-2 text-xs text-slate-400 pl-4 list-disc marker:text-emerald-500">
          <li><strong className="text-slate-200">Feature Extraction:</strong> The convolutional layers automatically detect textures, spots, color variations, and edge patterns associated with specific diseases.</li>
          <li><strong className="text-slate-200">High Accuracy Classification:</strong> Handles complex visual variations and scale differences in leaf images to predict 15 distinct disease classes.</li>
          <li><strong className="text-slate-200">Real-time Processing:</strong> Using the MobileNetV2 backbone ensures the model is lightweight and fast enough for web-based inference without requiring massive computational resources.</li>
        </ul>
      </div>

      {/* SVM Role */}
      <div className="rounded-xl border border-violet-500/30 bg-violet-500/5 p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center">
            <GitBranch className="text-violet-400" size={24} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-violet-300 uppercase tracking-wider">Support Vector Machine (SVM)</h4>
            <p className="text-[10px] text-violet-500/80 font-mono">High-Dimensional Decision Boundary</p>
          </div>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed mb-3">
          SVM is utilized as a robust baseline and comparative model. It operates by finding the optimal hyperplane that maximizes the margin between different disease classes in a high-dimensional feature space.
        </p>
        <ul className="space-y-2 text-xs text-slate-400 pl-4 list-disc marker:text-violet-500">
          <li><strong className="text-slate-200">Robustness to Overfitting:</strong> Highly effective in scenarios with clear margin of separation, especially when combined with powerful handcrafted features (like HOG or color histograms).</li>
          <li><strong className="text-slate-200">Non-linear Classification:</strong> By utilizing the RBF (Radial Basis Function) kernel, the SVM maps leaf features into higher dimensions to separate complex, non-linear disease patterns.</li>
          <li><strong className="text-slate-200">Comparative Baseline:</strong> Provides a traditional machine learning benchmark to evaluate the performance gains achieved by the deep learning CNN approach.</li>
        </ul>
      </div>

      {/* KNN Role */}
      <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-lg bg-sky-500/20 flex items-center justify-center">
            <GitBranch className="text-sky-400" size={24} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-sky-300 uppercase tracking-wider">K-Nearest Neighbours (KNN)</h4>
            <p className="text-[10px] text-sky-500/80 font-mono">Instance-based Learning</p>
          </div>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed mb-3">
          KNN acts as a straightforward, interpretable classification method. It classifies a leaf based on the majority vote of its 'K' most similar images in the training dataset, determined by distance metrics.
        </p>
        <ul className="space-y-2 text-xs text-slate-400 pl-4 list-disc marker:text-sky-500">
          <li><strong className="text-slate-200">Simplicity & Interpretability:</strong> Easy to understand—a new leaf is diagnosed simply by finding the most visually similar leaves in the database.</li>
          <li><strong className="text-slate-200">No Training Phase:</strong> As a lazy learner, KNN simply stores the dataset and performs computation only during prediction, making it quick to adapt to new data.</li>
          <li><strong className="text-slate-200">Feature Sensitivity:</strong> Relies heavily on the quality of extracted features (like HOG or pixel intensities) and the chosen distance metric (e.g., Euclidean distance) to find meaningful "neighbors."</li>
        </ul>
      </div>
    </div>
  );
}

// ── Legend row ─────────────────────────────────────────────────────────────
function FlowLegend() {
  return (
    <div className="flex flex-wrap gap-3 text-[10px] mb-4">
      {[
        { col: 'bg-teal-400',    label: 'Input / Output' },
        { col: 'bg-sky-400',     label: 'Process Step' },
        { col: 'bg-amber-400',   label: 'Algorithm' },
        { col: 'bg-blue-600',    label: 'Trained Model' },
        { col: 'bg-emerald-400', label: 'Result' },
        { col: 'bg-sky-200',     label: 'Data Split' },
      ].map(({ col, label }) => (
        <div key={label} className="flex items-center gap-1.5">
          <div className={`w-3 h-3 rounded ${col}`} />
          <span className="text-slate-400">{label}</span>
        </div>
      ))}
    </div>
  );
}

// ── Tabs ───────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'formulas', label: 'Formulas',      icon: Sigma },
  { id: 'roles',    label: 'Algorithm Roles', icon: FileText },
  { id: 'knn',      label: 'KNN Flowchart', icon: GitBranch },
  { id: 'svm',      label: 'SVM Flowchart', icon: GitBranch },
  { id: 'cnn',      label: 'CNN Flowchart', icon: Brain },
];

// ── Main component ─────────────────────────────────────────────────────────
export default function AlgorithmMetrics() {
  const [tab, setTab] = useState('formulas');

  return (
    <div className="glass-panel p-6 mt-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-sky-500/5 rounded-full blur-[80px] pointer-events-none" />

      {/* Header */}
      <div className="flex items-center gap-3 mb-2 relative z-10">
        <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center">
          <FlaskConical className="text-sky-400" size={20} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight">Algorithm Formulas & Flowcharts</h3>
          <p className="text-slate-500 text-xs">Mathematical foundations · SVM · KNN · CNN pipeline diagrams</p>
        </div>
      </div>

      <div className="h-px w-full bg-white/5 mb-4" />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 relative z-10">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              tab === id
                ? 'bg-sky-500/20 border-sky-500/50 text-sky-300 shadow-[0_0_12px_rgba(14,165,233,0.2)]'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Icon size={12} /> {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="relative z-10">
        {tab === 'formulas' && <FormulasSection />}
        {tab === 'roles'    && <AlgorithmRolesSection />}

        {tab === 'knn' && (
          <>
            <FlowLegend />
            <div className="flex justify-center">
              <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-6 inline-block">
                <p className="text-xs font-bold text-sky-300 uppercase tracking-widest text-center mb-4">K-Nearest Neighbours (KNN)</p>
                <KNNFlow />
              </div>
            </div>
          </>
        )}

        {tab === 'svm' && (
          <>
            <FlowLegend />
            <div className="flex justify-center">
              <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-6 inline-block">
                <p className="text-xs font-bold text-violet-300 uppercase tracking-widest text-center mb-4">Support Vector Machine (SVM)</p>
                <SVMFlow />
              </div>
            </div>
          </>
        )}

        {tab === 'cnn' && (
          <>
            <FlowLegend />
            <div className="flex justify-center">
              <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-6 inline-block">
                <p className="text-xs font-bold text-emerald-300 uppercase tracking-widest text-center mb-4">Convolutional Neural Network (CNN)</p>
                <CNNFlow />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
