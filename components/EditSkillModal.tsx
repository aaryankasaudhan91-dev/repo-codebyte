import React, { useState, useEffect } from 'react';
import { SkillGap } from '../types';

interface EditSkillModalProps {
  skill: SkillGap | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedSkill: SkillGap) => void;
}

const EditSkillModal: React.FC<EditSkillModalProps> = ({ skill, isOpen, onClose, onSave }) => {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [requiredLevel, setRequiredLevel] = useState(0);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (skill) {
      setCurrentLevel(skill.currentLevel);
      setRequiredLevel(skill.requiredLevel);
      setNotes(skill.notes || '');
    }
  }, [skill]);

  if (!isOpen || !skill) return null;

  const handleSave = () => {
    onSave({
      ...skill,
      currentLevel,
      requiredLevel,
      gap: Math.max(0, requiredLevel - currentLevel),
      notes
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden animate-[fadeIn_0.2s_ease-out]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-800/50 flex justify-between items-center">
            <div>
                <h3 className="text-lg font-bold text-white">Edit Skill Details</h3>
                <p className="text-xs text-cyan-400 font-medium">{skill.skill}</p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
            <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50 text-sm text-slate-300 italic">
                {skill.description}
            </div>

            {/* Sliders */}
            <div className="space-y-5">
                <div>
                    <div className="flex justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                        <span>Current Proficiency</span>
                        <span className="text-cyan-400">{currentLevel}%</span>
                    </div>
                    <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={currentLevel} 
                        onChange={(e) => setCurrentLevel(Number(e.target.value))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 hover:accent-cyan-400"
                    />
                </div>

                <div>
                    <div className="flex justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                        <span>Required Target</span>
                        <span className="text-indigo-400">{requiredLevel}%</span>
                    </div>
                    <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={requiredLevel} 
                        onChange={(e) => setRequiredLevel(Number(e.target.value))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400"
                    />
                </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Strategy Notes</label>
                <textarea 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add your personal development plan or notes here..."
                    className="w-full h-24 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:ring-2 focus:ring-cyan-500/50 outline-none resize-none"
                />
            </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-800/50 border-t border-slate-800 flex justify-end gap-3">
            <button 
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
                Cancel
            </button>
            <button 
                onClick={handleSave}
                className="px-4 py-2 text-sm font-bold text-white bg-cyan-600 hover:bg-cyan-500 rounded-lg shadow-lg shadow-cyan-500/20 transition-all active:scale-95"
            >
                Save Changes
            </button>
        </div>
      </div>
    </div>
  );
};

export default EditSkillModal;