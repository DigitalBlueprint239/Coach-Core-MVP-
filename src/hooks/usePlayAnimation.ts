import { useState, useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { CoordinateConverter } from '../utils/CoordinateConverter';

// Register the MotionPathPlugin to enable path animation
if (typeof window !== 'undefined') {
  gsap.registerPlugin(MotionPathPlugin);
}

export interface RouteData {
  playerId: string;
  points: { x: number; y: number }[];
  timing?: number;
}

export interface UsePlayAnimationProps {
  routes: RouteData[];
  playerSprites: Map<string, any>; 
  qbDropType?: '3-step' | '5-step' | '7-step';
  onFrame?: (progress: number) => void;
  onComplete?: () => void;
}

export interface PlayAnimationControls {
  isPlaying: boolean;
  isPaused: boolean;
  progress: number;
  currentTime: number;
  duration: number;
  speed: number;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  seek: (progress: number) => void;
  reset: () => void;
  stepForward: (seconds?: number) => void;
  stepBackward: (seconds?: number) => void;
  setPlaybackSpeed: (speed: number) => void;
}

export const usePlayAnimation = ({
  routes,
  playerSprites,
  qbDropType = '3-step',
  onFrame,
  onComplete
}: UsePlayAnimationProps): PlayAnimationControls => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  
  useEffect(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }

    if (!routes || routes.length === 0 || !playerSprites || playerSprites.size === 0) {
      setDuration(0);
      return;
    }

    const tl = gsap.timeline({
      paused: true,
      onUpdate: () => {
        if (!timelineRef.current) return;
        const prog = timelineRef.current.progress();
        const time = timelineRef.current.time();
        setProgress(prog);
        setCurrentTime(time);
        if (onFrame) onFrame(prog);
      },
      onComplete: () => {
        setIsPlaying(false);
        setIsPaused(true);
        if (onComplete) onComplete();
      }
    });

    let maxDuration = 0;

    routes.forEach(route => {
      const sprite = playerSprites.get(route.playerId);
      if (!sprite || !route.points || route.points.length < 2) return;

      let routeDuration = 3.0; 
      if (route.timing) {
        routeDuration = route.timing;
      } else {
        const startPoint = route.points[0];
        const lastPoint = route.points[route.points.length - 1];
        const depthPx = Math.abs(lastPoint.y - startPoint.y);
        const depthYards = depthPx / CoordinateConverter.PIXELS_PER_YARD_Y;

        if (depthYards < 5) routeDuration = 1.5;
        else if (depthYards < 12) routeDuration = 2.5;
        else routeDuration = 3.5 + ((depthYards - 12) * 0.1); 
      }

      if (routeDuration > maxDuration) maxDuration = routeDuration;

      // Konva proxy logic
      const isKonva = typeof sprite.x === 'function' && typeof sprite.y === 'function';
      if (isKonva) {
        const proxy = { x: sprite.x(), y: sprite.y() };
        tl.to(proxy, {
          motionPath: {
            path: route.points,
            curviness: 0.5,
            autoRotate: false, 
            align: "self"
          },
          duration: routeDuration,
          ease: "power1.inOut",
          onUpdate: () => {
            sprite.x(proxy.x);
            sprite.y(proxy.y);
          }
        }, 0);
      } else {
        tl.to(sprite, {
          motionPath: { path: route.points, curviness: 0.5, autoRotate: false, align: "self" },
          duration: routeDuration,
          ease: "power1.inOut"
        }, 0);
      }
    });

    tl.timeScale(speed);
    timelineRef.current = tl;
    setDuration(maxDuration);

    return () => {
      if (timelineRef.current) timelineRef.current.kill();
    };
  }, [routes, playerSprites, qbDropType, speed]);

  const play = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.play();
      setIsPlaying(true);
      setIsPaused(false);
    }
  }, []);

  const pause = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.pause();
      setIsPlaying(false);
      setIsPaused(true);
    }
  }, []);

  const toggle = useCallback(() => {
    if (timelineRef.current) {
      if (timelineRef.current.paused()) play();
      else pause();
    }
  }, [play, pause]);

  const seek = useCallback((prog: number) => {
    if (timelineRef.current) {
      timelineRef.current.progress(prog);
    }
  }, []);

  const reset = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.pause(0);
      setIsPlaying(false);
      setIsPaused(true);
    }
  }, []);

  const stepForward = useCallback((seconds: number = 0.1) => {
    if (timelineRef.current) {
      const newTime = timelineRef.current.time() + seconds;
      timelineRef.current.time(newTime);
    }
  }, []);

  const stepBackward = useCallback((seconds: number = 0.1) => {
    if (timelineRef.current) {
      const newTime = timelineRef.current.time() - seconds;
      timelineRef.current.time(newTime);
    }
  }, []);

  const setPlaybackSpeed = useCallback((newSpeed: number) => {
    setSpeed(newSpeed);
  }, []);

  return { isPlaying, isPaused, progress, currentTime, duration, speed, play, pause, toggle, seek, reset, stepForward, stepBackward, setPlaybackSpeed };
};