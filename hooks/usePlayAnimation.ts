import { useState, useCallback } from 'react';

// Accepts a stageRef that will be used later for Konva integration
export const usePlayAnimation = (stageRef: any) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const play = useCallback(() => {
    console.log("Animation: Play");
    setIsPlaying(true);
  }, []);

  const pause = useCallback(() => {
    console.log("Animation: Pause");
    setIsPlaying(false);
  }, []);

  const reset = useCallback(() => {
    console.log("Animation: Reset");
    setIsPlaying(false);
    setProgress(0);
  }, []);

  return {
    isPlaying,
    progress,
    play,
    pause,
    reset,
    setProgress
  };
};