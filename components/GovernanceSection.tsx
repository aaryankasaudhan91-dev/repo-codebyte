import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { AnalysisResult } from '../types';

interface GovernanceSectionProps {
  analysis: AnalysisResult;
}

const GovernanceSection: React.FC<GovernanceSectionProps> = ({ analysis }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl shadow-xl overflow-hidden mb-6 transition-all duration-300 hover:border-slate-600/50">
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex justify-between items-center p-5 hover:bg-white/5 transition-colors group"
      >
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/20 group-hover:bg-indigo-500/20 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
          </div>
          <div className="text-left">
            <h3 className="font-bold text-slate-100 text-lg">Governance Layer</h3>
            <p className="text-xs text-slate-400 font-medium">Fairness Checks & Interim Gap Analysis</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
             {/* Fairness Mock Check Badge */}
            <div className={`px-4 py-1.5 rounded-full text-xs font-bold border flex items-center gap-2 shadow-sm ${
                analysis.fairnessScore === 'Pass' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
            }`}>
                <span className={`w-2 h-2 rounded-full shadow-[0_0_8px] ${analysis.fairnessScore === 'Pass' ? 'bg-emerald-400 shadow-emerald-400/50' : 'bg-rose-400 shadow-rose-400/50'}`}></span>
                Fairness: {analysis.fairnessScore}
            </div>
            
            <div className={`p-1 rounded-full hover:bg-slate-700/50 transition-all duration-300 ${isExpanded ? 'rotate-180 bg-slate-700/30' : ''}`}>
                <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </div>
        </div>
      </button>

      <div className={`overflow-hidden transition-[max-height,opacity] duration-500 ease-in-out ${isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="p-6 border-t border-white/5 bg-slate-900/30">
          <div className="flex flex-col lg:flex-row gap-8">
            
            {/* Interim Skill Gap Chart */}
            <div className="flex-1 h-64">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Interim Skill Gap Analysis</h4>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analysis.skillGaps.slice(0, 5)} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis 
                    type="category" 
                    dataKey="skill" 
                    width={110} 
                    tick={{fontSize: 11, fill: '#94a3b8', fontWeight: 500}} 
                    tickLine={false}
                  />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ 
                        backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                        borderColor: 'rgba(71, 85, 105, 0.4)', 
                        color: '#f1f5f9',
                        borderRadius: '8px',
                        fontSize: '12px'
                    }}
                  />
                  <Legend wrapperStyle={{fontSize: '12px', paddingTop: '10px'}} iconType="circle" />
                  <Bar dataKey="currentLevel" name="Current" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={8} />
                  <Bar dataKey="requiredLevel" name="Required" fill="#64748b" radius={[0, 4, 4, 0]} barSize={8} fillOpacity={0.3} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Mock Compliance Data */}
            <div className="w-full lg:w-1/3 flex flex-col gap-3">
                 <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Compliance Checks</h4>
                 {[
                     { label: 'Data Privacy (GDPR)', status: 'Compliant' },
                     { label: 'Bias Audit (AI Act)', status: 'Verified' },
                     { label: 'Model Interpretability', status: 'High' }
                 ].map((item, idx) => (
                     <div key={idx} className="flex justify-between items-center p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 hover:bg-slate-800/80 transition-colors">
                         <span className="text-sm font-medium text-slate-300">{item.label}</span>
                         <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20">
                            {item.status}
                         </span>
                     </div>
                 ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GovernanceSection;