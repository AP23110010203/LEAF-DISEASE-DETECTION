import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useTheme } from '../../lib/ThemeContext';
import { BarChart3 } from 'lucide-react';

export default function TopPredictions({ predictions }) {
  const { theme } = useTheme();

  if (!predictions || predictions.length === 0) return null;

  // Transform data for recharts
  const chartData = predictions.map((pred, index) => {
    const rawVal = parseFloat(pred.percent.replace('%', ''));
    return {
      name: pred.disease.split(' ').slice(0, 2).join(' '), // Truncate very long names
      fullName: pred.disease,
      value: isNaN(rawVal) ? 0 : rawVal,
      // Map colors based on probability rank
      fill: index === 0 ? '#10b981' : index === 1 ? '#f59e0b' : '#64748b'
    };
  });

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/90 dark:bg-black/90 border border-slate-700/50 dark:border-white/10 p-4 rounded-xl shadow-2xl backdrop-blur-md">
          <p className="font-bold text-white mb-1 tracking-tight">{payload[0].payload.fullName}</p>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: payload[0].payload.fill }}></div>
            <p className="text-emerald-400 font-mono font-medium text-lg">{`${payload[0].value}%`}</p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-panel w-full h-full flex flex-col pt-2 relative overflow-hidden group">
      
      {/* Background glow specific to chart tile */}
      <div className="absolute -bottom-20 -right-20 w-48 h-48 bg-amber-500/5 rounded-full blur-[50px] pointer-events-none group-hover:bg-amber-500/10 transition-colors duration-700"></div>

      <div className="flex items-center gap-2 mb-6 z-10">
        <div className="p-2 bg-slate-200/50 dark:bg-slate-800/50 rounded-lg inline-flex">
          <BarChart3 size={20} className="text-slate-600 dark:text-slate-400" />
        </div>
        <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-widest">Network Distributions</h3>
      </div>
      
      <div className="flex-1 min-h-[220px] w-full z-10 -ml-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
            <XAxis 
              type="number" 
              hide={true} 
              domain={[0, 100]} 
            />
            <YAxis 
              type="category" 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: theme === 'dark' ? '#94a3b8' : '#475569', fontSize: 13, fontWeight: 500 }} 
              width={110}
            />
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}
            />
            <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={24} animationDuration={1500}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}
