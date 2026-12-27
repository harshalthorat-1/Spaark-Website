import { useCallback, useRef, useState } from 'react';

export interface HoverVideoAudioController {
  activeAudioId: string | null;
  blockedAudioId: string | null;
  requestHoverAudio: (id: string, video: HTMLVideoElement | null) => Promise<void>;
  releaseHoverAudio: (id: string, video: HTMLVideoElement | null) => void;
  toggleAudioClick: (id: string, video: HTMLVideoElement | null) => Promise<void>;
  muteAll: () => void;
}

/**
 * Ensures strictly one video plays audio at a time with graceful browser
 * autoplay fallback when unmuting on pointer hover before user interaction.
 */
export function useHoverVideoAudio(): HoverVideoAudioController {
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [blockedAudioId, setBlockedAudioId] = useState<string | null>(null);
  const activeVideoRef = useRef<HTMLVideoElement | null>(null);

  const muteAll = useCallback(() => {
    if (activeVideoRef.current) {
      activeVideoRef.current.muted = true;
    }
    activeVideoRef.current = null;
    setActiveAudioId(null);
    setBlockedAudioId(null);
  }, []);

  const requestHoverAudio = useCallback(
    async (id: string, video: HTMLVideoElement | null) => {
      if (!video) return;

      if (activeVideoRef.current && activeVideoRef.current !== video) {
        activeVideoRef.current.muted = true;
      }

      activeVideoRef.current = video;
      try {
        video.muted = false;
        await video.play();
        setActiveAudioId(id);
        setBlockedAudioId(null);
      } catch {
        // Browser blocked unmuted hover autoplay prior to click interaction -> fall back safely
        video.muted = true;
        setActiveAudioId(null);
        setBlockedAudioId(id);
        await video.play().catch(() => {});
      }
    },
    []
  );

  const releaseHoverAudio = useCallback((id: string, video: HTMLVideoElement | null) => {
    if (video) {
      video.muted = true;
    }
    setActiveAudioId((prev) => (prev === id ? null : prev));
    setBlockedAudioId((prev) => (prev === id ? null : prev));
    if (activeVideoRef.current === video) {
      activeVideoRef.current = null;
    }
  }, []);

  const toggleAudioClick = useCallback(
    async (id: string, video: HTMLVideoElement | null) => {
      if (!video) return;
      if (activeAudioId === id && !video.muted) {
        releaseHoverAudio(id, video);
        return;
      }
      await requestHoverAudio(id, video);
    },
    [activeAudioId, releaseHoverAudio, requestHoverAudio]
  );

  return {
    activeAudioId,
    blockedAudioId,
    requestHoverAudio,
    releaseHoverAudio,
    toggleAudioClick,
    muteAll,
  };
}
