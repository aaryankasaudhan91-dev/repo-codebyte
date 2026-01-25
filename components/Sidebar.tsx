import React from 'react';
import { UserProfile } from '../types';

interface SidebarProps {
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  onRunAnalysis: () => void;
  isProcessing: boolean;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ userProfile, setUserProfile, onRunAnalysis, isProcessing, onLogout }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setUserProfile(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="w-full md:w-80 bg-slate-900/80 backdrop-blur-xl border-r border-slate-800 flex flex-col h-full overflow-y-auto z-20 shadow-2xl relative">
      <div className="p-6 border-b border-slate-800 bg-slate-900/50">
        <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 group">
                <svg className="w-5 h-5 text-white transform group-hover:scale-110 transition-transform duration-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                   <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                </svg>
            </div>
            <div>
                <h1 className="text-xl font-bold text-slate-100 tracking-tight">MentO IntellO</h1>
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Career Architect v1.0</p>
            </div>
        </div>
      </div>

      <div className="p-6 space-y-8 flex-1">
        <div className="space-y-5">
            <div className="relative group">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 group-focus-within:text-cyan-400 transition-colors">Full Name</label>
            <input
                type="text"
                name="name"
                value={userProfile.name}
                onChange={handleChange}
                className="w-full bg-slate-950/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all shadow-inner"
                placeholder="e.g. Alex Chen"
            />
            </div>

            <div className="relative group">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 group-focus-within:text-cyan-400 transition-colors">Current Role</label>
            <input
                type="text"
                name="role"
                value={userProfile.role}
                onChange={handleChange}
                className="w-full bg-slate-950/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all shadow-inner"
                placeholder="e.g. Senior Analyst"
            />
            </div>

            <div className="relative group">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 group-focus-within:text-cyan-400 transition-colors">Target Role</label>
            <input
                type="text"
                name="targetRole"
                value={userProfile.targetRole}
                onChange={handleChange}
                className="w-full bg-slate-950/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all shadow-inner"
                placeholder="e.g. Product Manager"
            />
            </div>

            <div className="relative group">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 group-focus-within:text-cyan-400 transition-colors">Skill Inventory</label>
            <textarea
                name="skills"
                value={userProfile.skills}
                onChange={handleChange}
                rows={6}
                className="w-full bg-slate-950/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all shadow-inner resize-none text-sm leading-relaxed"
                placeholder="Python, React, Leadership..."
            />
            <p className="text-[10px] text-slate-500 mt-2 flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Comma separated values recommended
            </p>
            </div>
        </div>
      </div>

      <div className="p-6 bg-slate-900/50 border-t border-slate-800 space-y-4">
        <button
          onClick={onRunAnalysis}
          disabled={isProcessing}
          className={`group w-full py-3.5 px-4 rounded-xl font-bold text-white shadow-lg transition-all duration-300 transform hover:translate-y-[-1px] active:translate-y-[1px] relative overflow-hidden ${
            isProcessing
              ? 'bg-slate-700 cursor-not-allowed opacity-75'
              : 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:shadow-cyan-500/25'
          }`}
        >
            <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-700 ease-in-out -skew-x-12 -translate-x-[150%]"></div>
          {isProcessing ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Thinking...
            </span>
          ) : (
            'Run Simulation'
          )}
        </button>

        <button 
            onClick={onLogout}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;