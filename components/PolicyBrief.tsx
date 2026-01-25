import React from 'react';

interface PolicyBriefProps {
  content: string;
}

const PolicyBrief: React.FC<PolicyBriefProps> = ({ content }) => {
  const renderContent = (text: string) => {
      const lines = text.split('\n');
      return lines.map((line, index) => {
          if (line.trim().startsWith('**') || line.trim().match(/^\d+\./)) {
             // Header lines
             return (
                <div key={index} className="flex items-start gap-2 mt-5 mb-2">
                     <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 mt-2 flex-shrink-0"></span>
                     <h4 className="font-bold text-cyan-100 text-sm tracking-wide">
                        {line.replace(/\*\*/g, '').replace(/^\d+\.\s*/, '')}
                     </h4>
                </div>
             )
          }
          if (line.trim() === '') return <div key={index} className="h-2"></div>;
          
          return <p key={index} className="text-slate-300 text-sm leading-relaxed pl-4 border-l-2 border-slate-700/30 mb-2">{line.replace(/\*\*/g, '')}</p>
      });
  };

  return (
    <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl shadow-xl overflow-hidden flex flex-col h-full hover:border-slate-600/50 transition-colors">
      <div className="bg-gradient-to-r from-slate-900/50 to-slate-800/50 px-6 py-4 border-b border-white/5 flex justify-between items-center">
        <h3 className="font-bold text-slate-100 text-sm tracking-wide flex items-center gap-2">
            <div className="p-1.5 bg-purple-500/10 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-purple-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                </svg>
            </div>
            Policy Brief
        </h3>
        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 bg-purple-500/10 px-2 py-1 rounded border border-purple-500/20">
            AI Generated
        </span>
      </div>
      <div className="p-6 bg-slate-900/20 flex-1 overflow-y-auto max-h-[400px] scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          <div className="prose prose-invert prose-sm max-w-none">
             {renderContent(content)}
          </div>
      </div>
    </div>
  );
};

export default PolicyBrief;