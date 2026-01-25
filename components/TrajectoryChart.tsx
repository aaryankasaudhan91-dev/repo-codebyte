import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  ComposedChart
} from 'recharts';
import { TrajectoryPoint } from '../types';

interface TrajectoryChartProps {
  data: TrajectoryPoint[];
}

const TrajectoryChart: React.FC<TrajectoryChartProps> = ({ data }) => {
  const [activeData, setActiveData] = useState<TrajectoryPoint[]>(data);

  // Sync with prop changes
  useEffect(() => {
    setActiveData(data);
  }, [data]);

  // Simulate real-time market/potential fluctuations
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveData(currentData => {
        return currentData.map((point, index) => {
          // Keep the starting year stable, fluctuate future years
          if (index === 0) return point;
          
          // Random tiny fluctuation (-1.5 to +1.5)
          const fluctuation = (Math.random() - 0.5) * 3;
          let newPotential = point.potential + fluctuation;
          
          // Clamp between 0 and 100
          newPotential = Math.max(0, Math.min(100, newPotential));
          
          return { ...point, potential: newPotential };
        });
      });
    }, 2000); // Update every 2 seconds

    return () => clearInterval(interval);
  }, []);

  const downloadCSV = () => {
    if (!activeData.length) return;

    const headers = ['Year', 'Potential Score', 'Confidence', 'Role Level'];
    const rows = activeData.map(row => [
        row.year,
        row.potential.toFixed(2),
        row.confidence,
        `"${row.roleLevel}"`
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'career_trajectory.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl shadow-xl overflow-hidden flex flex-col h-full hover:border-slate-600/50 transition-colors">
      <div className="bg-white/5 px-6 py-4 border-b border-white/5 flex justify-between items-center">
         <div>
            <h3 className="text-sm font-bold text-slate-100 tracking-wide">Trajectory Simulation</h3>
            <p className="text-[10px] text-slate-400">5-Year Projection Model • Live Adjusting</p>
         </div>
         <div className="flex items-center gap-4">
             <button 
                onClick={downloadCSV}
                className="text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-white bg-slate-700/50 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2"
                title="Export Data as CSV"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Export
            </button>
             <div className="flex items-center gap-2 pl-4 border-l border-white/10">
                 <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 whitespace-nowrap hidden md:inline-block">
                    Positive Trend
                 </span>
                 <span className="relative flex h-2 w-2">
                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                   <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                 </span>
             </div>
         </div>
      </div>
      <div className="flex-1 min-h-[300px] p-4">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={activeData} margin={{ top: 20, right: 20, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="colorPotential" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} strokeOpacity={0.4} />
            <XAxis 
                dataKey="year" 
                stroke="#64748b" 
                tick={{fontSize: 12, fill: '#94a3b8'}} 
                tickLine={false} 
                axisLine={false} 
                dy={10}
            />
            <YAxis 
                stroke="#64748b" 
                tick={{fontSize: 12, fill: '#94a3b8'}} 
                tickLine={false} 
                axisLine={false} 
                domain={[0, 100]} 
                // Optimize rendering if changing rapidly
                allowDataOverflow={false} 
            />
            <Tooltip 
              contentStyle={{ 
                  backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                  borderColor: 'rgba(51, 65, 85, 0.5)', 
                  color: '#f1f5f9',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              itemStyle={{ color: '#22d3ee' }}
              cursor={{ stroke: '#334155', strokeWidth: 1, strokeDasharray: '4 4' }}
              // Custom formatter to handle floating points cleanly
              formatter={(value: number) => [value.toFixed(1), "Potential Score"]}
            />
            <Area type="monotone" dataKey="potential" stroke="none" fillOpacity={1} fill="url(#colorPotential)" isAnimationActive={false} />
            <Line 
                type="monotone" 
                dataKey="potential" 
                stroke="#22d3ee" 
                strokeWidth={3} 
                dot={{ r: 4, fill: '#0B1120', strokeWidth: 2, stroke: '#22d3ee' }} 
                activeDot={{ r: 6, fill: '#22d3ee', stroke: '#fff' }}
                isAnimationActive={true} // Keep line animation for smoothness
                animationDuration={1500}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TrajectoryChart;