import React, { useState } from 'react';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { usePlaybookData } from '../../../contexts/PlaybookDataContext';
import { analyzePlayWithAI, PlayAnalysisOutput } from '../../../services/aiService';

export const AdvancedTab: React.FC = () => {
  const { activePlay } = usePlaybookData();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<PlayAnalysisOutput | null>(null);

  const handleAIAnalysis = async () => {
    if (!activePlay) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzePlayWithAI(activePlay);
      setAnalysis(result);
    } catch (err) {
      console.error("Strategist Neural Link Failure:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="tab-content p-4 space-y-4">
      <CollapsibleSection id="ai-coaching" title="Strategist Neural Audit" defaultOpen>
        <div className="space-y-4 py-2">
          <p className="text-[11px] text-[var(--cc-text-tertiary)] leading-relaxed font-medium">
            Analyze spatial geometry, route intervals, and read structures using Pro-grade offensive logic.
          </p>
          
          <button
            onClick={handleAIAnalysis}
            disabled={isAnalyzing}
            className={`
              w-full py-3 rounded-xl font-black text-[10px] uppercase tracking-[0.15em] transition-all
              ${isAnalyzing 
                ? 'bg-[var(--cc-surface-hover)] text-[var(--cc-text-tertiary)] cursor-not-allowed' 
                : 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-[0_0_20px_rgba(34,211,238,0.2)] hover:scale-[1.02] active:scale-95'
              }
            `}
          >
            {isAnalyzing ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-3.5 w-3.5 text-cyan-400" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Analyzing Scheme...
              </span>
            ) : 'Run Neural Audit'}
          </button>

          {analysis && (
            <div className="mt-4 p-4 bg-black/40 rounded-xl border border-white/5 space-y-4 shadow-2xl animate-in">
              <div>
                <h4 className="text-[9px] font-black text-cyan-400 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                  Strategist Insights
                </h4>
                <p className="text-sm text-gray-100 leading-snug">{analysis.coachingNotes}</p>
              </div>
              
              <div>
                <h4 className="text-[9px] font-black text-cyan-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                  Read Progression
                </h4>
                <div className="space-y-1.5">
                  {analysis.readProgression.map((r, i) => (
                    <div key={i} className="flex items-center gap-3 group">
                      <span className="w-5 h-5 rounded-md bg-cyan-900/30 text-cyan-400 flex items-center justify-center text-[10px] font-black border border-cyan-500/20">{i+1}</span>
                      <span className="text-xs text-gray-300 font-medium">{r}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="pt-3 border-t border-white/5 flex justify-between items-center opacity-40">
                <span className="text-[8px] font-bold text-gray-600 uppercase tracking-widest">Neural v3.5-Turbo</span>
              </div>
            </div>
          )}
        </div>
      </CollapsibleSection>

      <CollapsibleSection id="export-v2" title="Export Assets">
        <div className="space-y-2 py-1">
          <button className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-lg border border-white/5 transition-all">
            Generate 4K PNG
          </button>
          <button className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-lg border border-white/5 transition-all">
            Build PDF Install
          </button>
        </div>
      </CollapsibleSection>
    </div>
  );
};
