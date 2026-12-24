import React, { useEffect, useRef, useState } from 'react';
import type { CookAction } from '../types';

export interface VideoClipEntry {
  action: string;
  mp4: string;
  webm?: string;
  poster?: string;
}

interface CookVideoBackgroundProps {
  action?: CookAction;
  enabled: boolean;
  reduceMotion: boolean;
  fallback: React.ReactNode;
}

export const CookVideoBackground: React.FC<CookVideoBackgroundProps> = ({
  action,
  enabled,
  reduceMotion,
  fallback,
}) => {
  const [clips, setClips] = useState<VideoClipEntry[]>([]);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const base = import.meta.env.BASE_URL || '/';
    fetch(`${base}videos/manifest.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.clips)) setClips(data.clips);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setVideoFailed(false);
  }, [action]);

  useEffect(() => {
    const onVis = () => {
      if (!videoRef.current) return;
      if (document.hidden) videoRef.current.pause();
      else void videoRef.current.play().catch(() => {});
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const saveData =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData);
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const clip = action ? clips.find((c) => c.action === action) : undefined;
  const canPlay = enabled && !reduceMotion && !prefersReduced && !saveData && Boolean(clip) && !videoFailed;

  if (!canPlay || !clip) {
    return <>{fallback}</>;
  }

  const base = import.meta.env.BASE_URL || '/';

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <video
        ref={videoRef}
        key={clip.mp4}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        poster={clip.poster ? `${base}${clip.poster}` : undefined}
        onError={() => setVideoFailed(true)}
        className="w-full h-full object-cover opacity-35 blur-[1px]"
      >
        {clip.webm && <source src={`${base}${clip.webm}`} type="video/webm" />}
        <source src={`${base}${clip.mp4}`} type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/60 to-slate-950/85" />
    </div>
  );
};
