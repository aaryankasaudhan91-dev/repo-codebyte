import React, { useState, useMemo, useEffect } from 'react';
import { ProgressLog, SkillGap } from '../types';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';

interface ProgressTrackerProps {
  logs: ProgressLog[];
  skills: SkillGap[];
  onAddLog: (log: ProgressLog) => void;
}

type ViewMode = 'weekly' | 'monthly' | 'yearly';

const ProgressTracker: React.FC<ProgressTrackerProps> = ({ logs, skills, onAddLog }) => {
  const [selectedSkill, setSelectedSkill] = useState('');
  const [activity, setActivity] = useState('');
  const [duration, setDuration] = useState(30);
  const [viewMode, setViewMode] = useState<ViewMode>('weekly');

  // Reset duration default when switching modes
  useEffect(() => {
    if (viewMode === 'weekly') setDuration(30);
    else if (viewMode === 'monthly') setDuration(1);
    else if (viewMode === 'yearly') setDuration(1);
  }, [viewMode]);

  // Calculate data based on view mode and corresponding unit
  const chartData = useMemo(() => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    if (viewMode === 'weekly') {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const data = days.map(day => ({ label: day, value: 0 }));
        
        // Start of current week (Sunday)
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        
        // End of week
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);

        logs.forEach(log => {
            if (log.durationUnit !== 'minutes') return; // Filter for unit
            const logDate = new Date(log.date);
            if (logDate >= startOfWeek && logDate <= endOfWeek) {
                const dayIndex = logDate.getDay();
                data[dayIndex].value += log.durationValue;
            }
        });
        return data;
    } 
    
    if (viewMode === 'monthly') {
        // Show aggregation by Month for the current year (Jan-Dec)
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const data = months.map(m => ({ label: m, value: 0 }));

        logs.forEach(log => {
            if (log.durationUnit !== 'months') return; // Filter for unit
            const logDate = new Date(log.date);
            if (logDate.getFullYear() === currentYear) {
                const monthIndex = logDate.getMonth();
                data[monthIndex].value += log.durationValue;
            }
        });
        return data;
    }

    if (viewMode === 'yearly') {
        // Show aggregation by Year (last 5 years)
        const years = Array.from({ length: 5 }, (_, i) => currentYear - 4 + i);
        const data = years.map(y => ({ label: y.toString(), value: 0 }));

        logs.forEach(log => {
            if (log.durationUnit !== 'years') return; // Filter for unit
            const logDate = new Date(log.date);
            const yearIndex = years.indexOf(logDate.getFullYear());
            if (yearIndex !== -1) {
                data[yearIndex].value += log.durationValue;
            }
        });
        return data;
    }

    return [];
  }, [logs, viewMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSkill || !activity) return;

    let unit: 'minutes' | 'months' | 'years' = 'minutes';
    if (viewMode === 'monthly') unit = 'months';
    if (viewMode === 'yearly') unit = 'years';

    const newLog: ProgressLog = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      skillName: selectedSkill,
      activity: activity,
      durationValue: duration,
      durationUnit: unit
    };

    onAddLog(newLog);
    setActivity('');
    // Reset based on current mode
    if (viewMode === 'weekly') setDuration(30);
    else setDuration(1);
  };

  const getInputConfig = () => {
      switch(viewMode) {
          case 'monthly': return { min: 1, max: 24, step: 1, label: 'Months', maxLabel: '24m' };
          case 'yearly': return { min: 1, max: 10, step: 0.5, label: 'Years', maxLabel: '10y' };
          default: return { min: 15, max: 240, step: 15, label: 'Minutes', maxLabel: '4h' };
      }
  };

  const config = getInputConfig();

  const formatTooltip = (value: number) => [`${value} ${config.label.toLowerCase()}`, 'Duration'];

  return (
    <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl shadow-xl overflow-hidden flex flex-col h-full hover:border-slate-600/50 transition-colors">
      <div className="bg-white/5 px-6 py-4 border-b border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
        <h3 className="font-bold text-slate-100 text-sm tracking-wide flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
            </svg>
            Progress Tracker
        </h3>
        
        <div className="flex bg-slate-900/50 rounded-lg p-1 border border-slate-700/50">
            {(['weekly', 'monthly', 'yearly'] as ViewMode[]).map((mode) => (
                <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${
                        viewMode === mode 
                        ? 'bg-emerald-500/20 text-emerald-400 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                >
                    {mode}
                </button>
            ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row h-full">
        {/* Left: Input Form */}
        <div className="p-6 w-full lg:w-1/3 border-b lg:border-b-0 lg:border-r border-slate-700/50 bg-slate-900/20">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1.5">Target Skill</label>
                    <select 
                        value={selectedSkill}
                        onChange={(e) => setSelectedSkill(e.target.value)}
                        className="w-full bg-slate-950/50 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:ring-1 focus:ring-emerald-500/50 outline-none"
                    >
                        <option value="">Select a skill...</option>
                        {skills.map((s, idx) => (
                            <option key={idx} value={s.skill}>{s.skill}</option>
                        ))}
                    </select>
                </div>
                
                <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1.5">Activity Log</label>
                    <input 
                        type="text" 
                        value={activity}
                        onChange={(e) => setActivity(e.target.value)}
                        placeholder={viewMode === 'weekly' ? "e.g. Read documentation" : viewMode === 'monthly' ? "e.g. Completed Course" : "e.g. Worked as Senior Dev"}
                        className="w-full bg-slate-950/50 border border-slate-700/50 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:ring-1 focus:ring-emerald-500/50 outline-none placeholder-slate-600"
                    />
                </div>

                <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1.5">Duration: {duration} {config.label}</label>
                    <input 
                        type="range" 
                        min={config.min} 
                        max={config.max} 
                        step={config.step}
                        value={duration}
                        onChange={(e) => setDuration(Number(e.target.value))}
                        className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                        <span>{config.min} {config.label.charAt(0).toLowerCase()}</span>
                        <span>{config.maxLabel}</span>
                    </div>
                </div>

                <button 
                    type="submit"
                    disabled={!selectedSkill || !activity}
                    className="w-full py-2.5 rounded-xl bg-emerald-600/20 text-emerald-400 font-bold text-xs border border-emerald-500/30 hover:bg-emerald-600 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-900/20 active:scale-95"
                >
                    + Log Activity
                </button>
            </form>
        </div>

        {/* Right: Chart & List */}
        <div className="flex-1 p-6 flex flex-col">
            {/* Chart */}
            <div className="h-40 mb-6 relative">
                <div className="absolute top-0 right-0 text-[10px] text-slate-500 font-mono">
                    {viewMode === 'weekly' ? 'This Week (Minutes)' : viewMode === 'monthly' ? 'Annual Overview (Months)' : '5-Year History (Years)'}
                </div>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{top: 10, right: 0, left: -20, bottom: 0}}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                        <XAxis 
                            dataKey="label" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fill: '#64748b', fontSize: 10}} 
                        />
                        <Tooltip 
                            cursor={{fill: 'rgba(255,255,255,0.05)'}}
                            contentStyle={{ 
                                backgroundColor: '#0f172a', 
                                border: '1px solid #334155', 
                                borderRadius: '8px',
                                fontSize: '12px',
                                color: '#e2e8f0'
                            }}
                            formatter={formatTooltip}
                        />
                        <Bar dataKey="value" radius={[4, 4, 4, 4]}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.value > 0 ? '#10b981' : '#334155'} fillOpacity={entry.value > 0 ? 0.8 : 0.3} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Recent Logs List */}
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3">Recent {config.label} Logs</h4>
            <div className="flex-1 overflow-y-auto pr-1 space-y-2 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent max-h-[160px]">
                {logs.filter(l => l.durationUnit === config.label.toLowerCase()).length === 0 ? (
                    <div className="text-center text-slate-500 text-xs py-8">No {config.label.toLowerCase()} logged yet.</div>
                ) : (
                    logs.filter(l => l.durationUnit === config.label.toLowerCase()).slice().reverse().map((log) => (
                        <div key={log.id} className="flex justify-between items-center p-3 bg-slate-900/40 rounded-lg border border-slate-800/50 group hover:border-slate-700 transition-colors">
                            <div>
                                <div className="text-xs font-bold text-slate-200 group-hover:text-emerald-400 transition-colors">{log.skillName}</div>
                                <div className="text-[10px] text-slate-400">{log.activity}</div>
                            </div>
                            <div className="text-right">
                                <div className="text-[10px] font-mono text-slate-500">{new Date(log.date).toLocaleDateString()}</div>
                                <div className="text-[10px] font-bold text-emerald-500/80">{log.durationValue} {log.durationUnit}</div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressTracker;