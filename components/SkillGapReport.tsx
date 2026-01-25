import React from 'react';
import { SkillGap } from '../types';

interface SkillGapReportProps {
  gaps: SkillGap[];
  onImproveSkill: (skillName: string) => void;
  onEditSkill: (skill: SkillGap) => void;
}

const SkillGapReport: React.FC<SkillGapReportProps> = ({ gaps, onImproveSkill, onEditSkill }) => {
  return (
    <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl shadow-xl overflow-hidden hover:border-slate-600/50 transition-colors flex flex-col h-full">
        <div className="bg-white/5 px-6 py-4 border-b border-white/5 flex justify-between items-center">
            <h3 className="font-bold text-slate-100 text-sm tracking-wide">Skill Gap Report</h3>
            <span className="text-[10px] text-slate-400 italic">Actions simulate 10% learning progress</span>
        </div>
        <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-sm text-slate-400 border-collapse">
                <thead className="bg-slate-900/40 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                        <th className="px-6 py-4 font-medium">Skill</th>
                        <th className="px-6 py-4 font-medium">Possessed</th>
                        <th className="px-6 py-4 font-medium">Required</th>
                        <th className="px-6 py-4 font-medium">Gap</th>
                        <th className="px-6 py-4 font-medium">Status</th>
                        <th className="px-6 py-4 font-medium text-right">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/30">
                    {gaps.map((gap, idx) => (
                        <tr key={idx} className="hover:bg-white/5 transition-colors group">
                            <td className="px-6 py-4 max-w-[250px]">
                                <div className="font-medium text-slate-200 group-hover:text-cyan-300 transition-colors flex items-center gap-2">
                                    {gap.skill}
                                    {gap.notes && (
                                        <span className="text-[10px] bg-slate-700 text-slate-300 px-1.5 rounded" title={gap.notes}>Note</span>
                                    )}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-1 leading-tight line-clamp-2">{gap.description}</div>
                            </td>
                            <td className="px-6 py-4 w-48">
                                <div className="flex items-center gap-3">
                                    <div className="relative flex-1 h-2 bg-slate-800 rounded-full overflow-hidden shadow-inner ring-1 ring-white/5">
                                        <div 
                                            className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-cyan-400 transition-all duration-1000 ease-out relative" 
                                            style={{ width: `${gap.currentLevel}%` }}
                                        >
                                            {/* Shimmer effect on the bar */}
                                            <div className="absolute top-0 bottom-0 right-0 w-full bg-gradient-to-l from-white/20 to-transparent"></div>
                                            <div className="absolute top-0 right-0 bottom-0 w-1 bg-white/60 blur-[1px] shadow-[0_0_8px_rgba(255,255,255,0.8)]"></div>
                                        </div>
                                    </div>
                                    <span className="text-xs font-mono w-8 text-right text-slate-300">{gap.currentLevel}%</span>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <span className="text-slate-400 text-xs font-mono">{gap.requiredLevel}%</span>
                            </td>
                            <td className="px-6 py-4">
                                <span className={`font-mono font-bold text-xs ${gap.gap > 30 ? 'text-rose-400' : gap.gap > 10 ? 'text-amber-400' : 'text-emerald-400'}`}>
                                    -{gap.gap}%
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                {gap.gap > 30 ? (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                        Critical
                                    </span>
                                ) : gap.gap > 10 ? (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                        Moderate
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                        On Track
                                    </span>
                                )}
                            </td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex justify-end items-center gap-2">
                                    <button
                                        onClick={() => onEditSkill(gap)}
                                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                                        title="Edit Details"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={() => onImproveSkill(gap.skill)}
                                        disabled={gap.gap <= 0}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                                            gap.gap <= 0 
                                            ? 'bg-emerald-500/10 text-emerald-500 cursor-not-allowed border border-emerald-500/20' 
                                            : 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white border border-indigo-500/20 shadow-sm hover:shadow-indigo-500/30 active:scale-95'
                                        }`}
                                    >
                                        {gap.gap <= 0 ? (
                                            <>
                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                                Done
                                            </>
                                        ) : (
                                            <>
                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                                                Train
                                            </>
                                        )}
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
  );
};

export default SkillGapReport;