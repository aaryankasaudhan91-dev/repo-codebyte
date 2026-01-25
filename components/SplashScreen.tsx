import React from 'react';

const SplashScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 text-white">
      <div className="text-center animate-pulse flex flex-col items-center">
         <div className="h-24 w-24 rounded-3xl bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center shadow-2xl shadow-cyan-500/30 mb-8 animate-[bounce_3s_infinite]">
            <svg className="w-12 h-12 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
        </div>
        <h1 className="text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-indigo-500 tracking-tighter mb-4">
          MentO IntellO
        </h1>
        <p className="text-slate-400 text-lg tracking-wide">AI-Driven Career Architect</p>
      </div>
      <div className="mt-8">
          <div className="w-24 h-1 bg-slate-800 rounded-full overflow-hidden relative">
              <div className="absolute top-0 left-0 h-full bg-cyan-500 w-1/2 animate-[loading_1.5s_ease-in-out_infinite]"></div>
          </div>
      </div>
      <style>{`
        @keyframes loading {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;