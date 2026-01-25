import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import Sidebar from './components/Sidebar';
import SkillGraph from './components/SkillGraph';
import TrajectoryChart from './components/TrajectoryChart';
import GovernanceSection from './components/GovernanceSection';
import SkillGapReport from './components/SkillGapReport';
import PolicyBrief from './components/PolicyBrief';
import ProgressTracker from './components/ProgressTracker';
import SplashScreen from './components/SplashScreen';
import AuthPage from './components/AuthPage';
import EditSkillModal from './components/EditSkillModal';
import { UserProfile, AnalysisResult, SkillGap, ProgressLog } from './types';
import { runFullAnalysis } from './services/mockData';
import { generatePolicyBrief } from './services/geminiService';

const App: React.FC = () => {
  // App State
  const [loading, setLoading] = useState(true); // Splash screen state
  const [isAuthenticated, setIsAuthenticated] = useState(false); // Auth state
  
  // Dashboard State
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: '',
    role: '',
    targetRole: '',
    skills: ''
  });

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [policyBrief, setPolicyBrief] = useState<string>('');
  const [progressLogs, setProgressLogs] = useState<ProgressLog[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Modal State
  const [editingSkill, setEditingSkill] = useState<SkillGap | null>(null);

  // Simulate Splash Screen
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2500); // Slightly longer for effect
    return () => clearTimeout(timer);
  }, []);

  const handleRunAnalysis = async () => {
    setIsProcessing(true);
    
    // Simulate processing delay
    setTimeout(async () => {
        // Pass full profile for smarter graph generation
        const result = runFullAnalysis(userProfile);
        setAnalysis(result);

        // Run Gemini Logic
        const brief = await generatePolicyBrief(
            userProfile, 
            result.skillGaps, 
            result.trajectory,
            result.graphData
        );
        setPolicyBrief(brief);
        
        setIsProcessing(false);
    }, 1200);
  };

  const handleImproveSkill = (skillName: string) => {
    if (!analysis) return;

    const updatedGaps = analysis.skillGaps.map(gap => {
      if (gap.skill === skillName) {
        // Simulate completing a training module: +10% proficiency
        const newCurrent = Math.min(100, gap.currentLevel + 10);
        // Recalculate gap (min 0)
        const newGap = Math.max(0, gap.requiredLevel - newCurrent);
        
        return {
          ...gap,
          currentLevel: newCurrent,
          gap: newGap
        };
      }
      return gap;
    });

    setAnalysis({
      ...analysis,
      skillGaps: updatedGaps
    });
  };

  const handleSaveSkill = (updatedSkill: SkillGap) => {
      if (!analysis) return;

      const updatedGaps = analysis.skillGaps.map(gap => 
        gap.skill === updatedSkill.skill ? updatedSkill : gap
      );

      setAnalysis({
          ...analysis,
          skillGaps: updatedGaps
      });
  };

  const handleAddProgressLog = (log: ProgressLog) => {
      setProgressLogs(prev => [...prev, log]);
  };

  const handleExportPDF = () => {
    if (!analysis) return;

    const doc = new jsPDF();
    const primaryColor = [6, 182, 212]; // Cyan-500
    const secondaryColor = [15, 23, 42]; // Slate-900

    // Header
    doc.setFontSize(22);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("MentO IntellO", 14, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text("Strategic Career Report", 14, 28);
    
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text(`Generated for: ${userProfile.name} | ${new Date().toLocaleDateString()}`, 14, 34);
    if (userProfile.targetRole) {
        doc.text(`Target Role: ${userProfile.targetRole}`, 14, 39);
    }

    // Line separator
    doc.setDrawColor(200);
    doc.line(14, 42, 196, 42);

    let finalY = 52;

    // Policy Brief Section
    if (policyBrief) {
        doc.setFontSize(14);
        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        doc.text("Executive Policy Brief", 14, finalY);
        finalY += 8;

        doc.setFontSize(10);
        doc.setTextColor(60);
        
        // Basic Markdown cleanup for PDF
        const cleanText = policyBrief.replace(/\*\*/g, '').replace(/#/g, '');
        const splitText = doc.splitTextToSize(cleanText, 180);
        doc.text(splitText, 14, finalY);
        finalY += splitText.length * 5 + 10;
    }

    // Skill Gap Table
    doc.setFontSize(14);
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text("Skill Gap Analysis", 14, finalY);
    finalY += 6;

    const tableData = analysis.skillGaps.map(gap => {
        let skillText = gap.description ? `${gap.skill}\n(${gap.description})` : gap.skill;
        if (gap.notes) {
            skillText += `\n\nNotes: ${gap.notes}`;
        }
        return [
            skillText,
            `${gap.currentLevel}%`,
            `${gap.requiredLevel}%`,
            `${gap.gap}%`,
            gap.gap > 30 ? 'Critical' : gap.gap > 10 ? 'Moderate' : 'On Track'
        ];
    });

    autoTable(doc, {
        startY: finalY,
        head: [['Skill', 'Possessed', 'Required', 'Gap', 'Status']],
        body: tableData,
        headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        styles: { font: "helvetica", fontSize: 10 },
        columnStyles: { 0: { cellWidth: 50 } }, // Give more width to the Skill/Description column
        theme: 'grid'
    });

    finalY = (doc as any).lastAutoTable.finalY + 15;

    // Progress Logs Section (if exists)
    if (progressLogs.length > 0) {
        doc.setFontSize(14);
        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        doc.text("Progress Activity Log", 14, finalY);
        finalY += 6;

        const logData = progressLogs.map(log => [
            new Date(log.date).toLocaleDateString(),
            log.skillName,
            log.activity,
            `${log.durationValue} ${log.durationUnit}`
        ]);

        autoTable(doc, {
            startY: finalY,
            head: [['Date', 'Skill', 'Activity', 'Duration']],
            body: logData,
            headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255] }, // Emerald header
            alternateRowStyles: { fillColor: [240, 253, 244] },
            styles: { font: "helvetica", fontSize: 9 },
            theme: 'grid'
        });
    }

    doc.save(`MentO_IntellO_${userProfile.name.replace(/\s+/g, '_')}_Report.pdf`);
  };

  const handleLogin = () => {
      setIsAuthenticated(true);
  };

  const handleLogout = () => {
      setIsAuthenticated(false);
      setAnalysis(null);
      setPolicyBrief('');
      setProgressLogs([]);
  };

  if (loading) return <SplashScreen />;
  if (!isAuthenticated) return <AuthPage onLogin={handleLogin} />;

  return (
    <div className="flex h-screen bg-[#0B1120] text-slate-200 overflow-hidden font-sans relative">
      {/* Background Ambient Glow */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-cyan-900/10 rounded-full blur-[120px] opacity-40"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-900/10 rounded-full blur-[100px] opacity-40"></div>
      </div>

      {/* Sidebar - Input */}
      <Sidebar 
        userProfile={userProfile} 
        setUserProfile={setUserProfile} 
        onRunAnalysis={handleRunAnalysis}
        isProcessing={isProcessing}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 relative z-10 scroll-smooth">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4 animate-fade-in-down">
          <div>
             <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 tracking-tight">
                Career Dashboard
             </h2>
             <p className="text-slate-400 mt-1 font-medium">
                 {analysis 
                    ? `Analysis for ${userProfile.name || 'User'} • ${new Date(analysis.timestamp).toLocaleDateString()}` 
                    : "Welcome back, Ready to design your future."}
             </p>
          </div>
          {analysis && (
            <div className="flex items-center gap-2 px-3 py-1 bg-cyan-950/30 border border-cyan-900/50 rounded-full text-cyan-400 text-xs font-mono">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                </span>
                AI Model Active
            </div>
          )}
        </div>

        {/* Dynamic Content */}
        {!analysis ? (
           <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500 border border-dashed border-slate-800 rounded-3xl bg-slate-900/20 backdrop-blur-sm animate-pulse-slow">
             <div className="p-6 bg-slate-800/50 rounded-full mb-6 ring-1 ring-slate-700">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-cyan-500/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
             </div>
             <p className="text-xl font-semibold text-slate-300">Awaiting Simulation Data</p>
             <p className="text-sm mt-2 max-w-md text-center">Enter your profile details in the sidebar and click "Run Simulation" to generate your career trajectory.</p>
           </div>
        ) : (
          <div className="space-y-6 animate-[fadeIn_0.6s_ease-out]">
            
            {/* Governance & Analysis */}
            <GovernanceSection analysis={analysis} />

            {/* Visualizations Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
               <SkillGraph data={analysis.graphData} />
               <TrajectoryChart data={analysis.trajectory} />
            </div>

            {/* Reports Section Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-4 border-t border-slate-800/50">
               <div>
                  <h3 className="text-xl font-bold text-slate-200 tracking-tight">Strategic Reporting</h3>
                  <p className="text-sm text-slate-400">Actionable insights and comprehensive analysis.</p>
               </div>
               <button
                  onClick={handleExportPDF}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20 active:scale-95 border border-indigo-400/20"
               >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download PDF Report
               </button>
            </div>

            {/* New Progress Tracker */}
            <div className="h-[400px]">
               <ProgressTracker 
                  logs={progressLogs} 
                  skills={analysis.skillGaps} 
                  onAddLog={handleAddProgressLog} 
               />
            </div>

            {/* Reports Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 pb-10">
                <SkillGapReport 
                    gaps={analysis.skillGaps} 
                    onImproveSkill={handleImproveSkill}
                    onEditSkill={setEditingSkill}
                />
                <PolicyBrief content={policyBrief} />
            </div>

          </div>
        )}
      </main>

      {/* Modals */}
      <EditSkillModal 
        isOpen={!!editingSkill} 
        skill={editingSkill} 
        onClose={() => setEditingSkill(null)}
        onSave={handleSaveSkill}
      />
    </div>
  );
};

export default App;