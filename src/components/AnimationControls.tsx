import React, { useRef, useState } from 'react';

// --- Icons ---

const PlayIcon: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5 3 19 12 5 21 5 3"/></svg>
);

const PauseIcon: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
);

const ResetIcon: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 12"/><path d="M3 3v9h9"/></svg>
);

const StepBackIcon: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
);

const StepForwardIcon: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
);

// --- Component ---

interface AnimationControlsProps {
  isPlaying: boolean;
  isPaused: boolean;
  progress: number; // 0 to 1
  currentTime: number; // Seconds
  duration: number; // Seconds
  speed: number;
  
  onPlayToggle: () => void;
  onSeek: (progress: number) => void;
  onReset: () => void;
  onStepForward?: () => void;
  onStepBackward?: () => void;
  onSpeedChange?: (speed: number) => void;
  
  showDepthMarkers?: boolean;
}

export const AnimationControls: React.FC<AnimationControlsProps> = ({
  isPlaying,
  isPaused,
  progress,
  currentTime,
  duration,
  speed,
  onPlayToggle,
  onSeek,
  onReset,
  onStepForward,
  onStepBackward,
  onSpeedChange,
  showDepthMarkers = false
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Format time: 0:00.0
  const formatTime = (t: number) => {
    const mins = Math.floor(t / 60);
    const secs = Math.floor(t % 60);
    const ms = Math.floor((t % 1) * 10);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms}`;
  };

  const handleSpeedCycle = () => {
    if (!onSpeedChange) return;
    // Cycle: 0.5 -> 1.0 -> 1.5 -> 2.0 -> 0.5
    const speeds = [0.5, 1.0, 1.5, 2.0];
    const currentIndex = speeds.indexOf(speed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    onSpeedChange(speeds[nextIndex]);
  };

  // Scrubber Interaction Logic
  const calculateProgress = (clientX: number) => {
    if (!trackRef.current) return 0;
    const rect = trackRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const p = Math.max(0, Math.min(1, x / rect.width));
    return p;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    const p = calculateProgress(e.clientX);
    onSeek(p);
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const p = calculateProgress(e.clientX);
    onSeek(p);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.target as Element).releasePointerCapture(e.pointerId);
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 z-40 bg-[#16202E]/95 backdrop-blur-md border-t border-gray-700 shadow-2xl pb-6 select-none">
      <div className="max-w-3xl mx-auto px-6 py-3 flex flex-col gap-3">
        
        {/* Row 1: Time, Buttons, Speed */}
        <div className="flex items-center justify-between">
          
          {/* Time Display */}
          <div className="w-24 font-mono text-xs font-medium text-gray-400 tabular-nums">
            <span className="text-white text-sm">{formatTime(currentTime)}</span>
            <span className="mx-1 opacity-50">/</span>
            <span>{formatTime(duration)}</span>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            <button 
              onClick={onReset}
              className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
              title="Reset"
            >
              <ResetIcon className="w-5 h-5" />
            </button>
            
            <button 
              onClick={onStepBackward}
              disabled={!onStepBackward}
              className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors disabled:opacity-30"
              title="-0.1s"
            >
              <StepBackIcon className="w-5 h-5" />
            </button>

            <button 
              onClick={onPlayToggle}
              className={`
                w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-95
                ${isPlaying 
                  ? 'bg-amber-500 hover:bg-amber-400 shadow-amber-900/40 text-black' 
                  : 'bg-blue-600 hover:bg-blue-500 shadow-blue-900/40 text-white'
                }
              `}
            >
              {isPlaying ? (
                <PauseIcon className="w-5 h-5 fill-current" />
              ) : (
                <PlayIcon className="w-5 h-5 fill-current ml-0.5" />
              )}
            </button>

            <button 
               onClick={onStepForward}
               disabled={!onStepForward}
               className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors disabled:opacity-30"
               title="+0.1s"
            >
              <StepForwardIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Speed Toggle */}
          <div className="w-24 flex justify-end">
            <button
              onClick={handleSpeedCycle}
              className="px-2 py-1 rounded-md text-[10px] font-bold font-mono bg-gray-800 text-gray-300 border border-gray-600 hover:bg-gray-700 hover:text-white transition-colors uppercase tracking-wider min-w-[3rem] text-center"
              title="Playback Speed"
            >
              {speed}x
            </button>
          </div>
        </div>

        {/* Row 2: Scrubber */}
        <div className="relative h-4 group touch-none flex items-center">
           {/* Track Bg */}
           <div 
             ref={trackRef}
             className="relative w-full h-1.5 bg-gray-700 rounded-full overflow-hidden cursor-pointer group-hover:h-2 transition-all"
             onPointerDown={handlePointerDown}
             onPointerMove={handlePointerMove}
             onPointerUp={handlePointerUp}
           >
             {/* Buffered/Total Range (Visual only for now) */}
             <div className="absolute inset-0 bg-gray-600/30" />
             
             {/* Progress Fill */}
             <div 
               className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]"
               style={{ width: `${progress * 100}%` }}
             />
           </div>

           {/* Playhead Handle */}
           <div 
              className={`
                absolute top-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-md cursor-grab active:cursor-grabbing 
                transition-transform pointer-events-none ring-2 ring-blue-500/50
                ${isDragging ? 'scale-125' : 'scale-100 group-hover:scale-110'}
              `}
              style={{ 
                left: `${progress * 100}%`,
                transform: 'translate(-50%, -50%)' 
              }}
           />
        </div>

      </div>
    </div>
  );
};