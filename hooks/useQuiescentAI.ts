
import { useEffect, useRef } from 'react';
import { usePlaybookData } from '../contexts/PlaybookDataContext';
import { analyzePlayWithAI } from '../services/aiService';

export const useQuiescentAI = () => {
  const { activePlay, dispatch } = usePlaybookData();
  // Fix: Use ReturnType<typeof setTimeout> to avoid NodeJS namespace dependency in browser environments
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!activePlay || !activePlay.semanticDirty) return;

    // Reset timer on every edit
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(async () => {
      try {
        console.log(`[AI Strategist] Auditing play: ${activePlay.name}`);
        const analysis = await analyzePlayWithAI(activePlay);
        
        // Map analysis to semantic fields
        // Heuristic: identify families/concepts from analysis text if structured schema fails
        dispatch({
          type: 'SET_SEMANTICS',
          payload: {
            playId: activePlay.id,
            families: activePlay.offensiveFamilies?.length ? activePlay.offensiveFamilies : ["Pro Style"],
            concepts: analysis.readProgression.slice(0, 2), // Example mapping
            tags: analysis.strengths
          }
        });
      } catch (err) {
        console.error("AI Quiescence Audit failed:", err);
      }
    }, 3000); // 3 second stability required

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [activePlay?.version, activePlay?.semanticDirty]);
};
