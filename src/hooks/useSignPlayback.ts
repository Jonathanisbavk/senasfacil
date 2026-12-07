import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { SignEntry } from "@/lib/signs/signDictionary";

export const SPEEDS = [0.5, 1, 1.5] as const;
export type PlaybackSpeed = (typeof SPEEDS)[number];
export type MediaStatus = "idle" | "loading" | "ready" | "error";

const BASE_IMAGE_MS = 1200;
const ERROR_SKIP_MS = 1200;

export interface SignPlayback {
  sequence: SignEntry[];
  total: number;
  index: number;
  current: SignEntry | undefined;
  isPlaying: boolean;
  completed: boolean;
  speed: PlaybackSpeed;
  mediaStatus: MediaStatus;
  error: string;
  videoRef: RefObject<HTMLVideoElement | null>;
  play: () => void;
  pause: () => void;
  next: () => void;
  previous: () => void;
  restart: () => void;
  repeat: () => void;
  selectIndex: (index: number) => void;
  setSpeed: (speed: PlaybackSpeed) => void;
  markLoaded: () => void;
  markFailed: () => void;
  handleVideoEnded: () => void;
}

/**
 * Single state engine for the visual sequence. Image timers, video events,
 * navigation and error recovery live here; the player only renders state.
 */
export function useSignPlayback(
  sequence: SignEntry[],
  autoPlay: boolean,
  startIndex = 0,
): SignPlayback {
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [speed, setSpeedState] = useState<PlaybackSpeed>(1);
  const [mediaStatus, setMediaStatus] = useState<MediaStatus>("idle");
  const [error, setError] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const total = sequence.length;
  const current = sequence[index];

  const indexRef = useRef(index);
  indexRef.current = index;
  const totalRef = useRef(total);
  totalRef.current = total;
  const completedRef = useRef(completed);
  completedRef.current = completed;

  // A new conversion stops the previous sequence, clears timers and restarts from the first item.
  useEffect(() => {
    setIndex(Math.max(0, Math.min(startIndex, total - 1)));
    setCompleted(false);
    setMediaStatus("idle");
    setError("");
    setIsPlaying(autoPlay && total > 0);
  }, [sequence, autoPlay, total, startIndex]);

  const advance = useCallback(() => {
    const at = indexRef.current;
    if (at + 1 < totalRef.current) {
      setMediaStatus("idle");
      setIndex(at + 1);
    } else {
      setIsPlaying(false);
      setCompleted(true);
    }
  }, []);

  const goTo = useCallback((target: number) => {
    if (!totalRef.current) return;
    const clamped = Math.max(0, Math.min(target, totalRef.current - 1));
    setIndex(clamped);
    setCompleted(false);
    setMediaStatus("idle");
    setError("");
  }, []);

  // Images advance automatically after their display time, scaled by playback speed.
  useEffect(() => {
    if (!isPlaying || !current || (current.kind ?? "image") !== "image") return;
    const timer = window.setTimeout(
      advance,
      ((current.durationMs ?? BASE_IMAGE_MS) + (current.pauseAfterMs ?? 0)) / speed,
    );
    return () => window.clearTimeout(timer);
  }, [current, isPlaying, speed, advance]);

  // Videos play completely; playbackRate follows the selected speed.
  useEffect(() => {
    const element = videoRef.current;
    if (!element || !current || (current.kind ?? "image") !== "video") return;
    element.playbackRate = speed;
    if (isPlaying) {
      element.play().catch(() => {
        setIsPlaying(false);
        setError("No se pudo reproducir el video. Pulsa reproducir para intentarlo otra vez.");
      });
    } else {
      element.pause();
    }
  }, [current, isPlaying, speed]);

  // A failed resource never blocks the sequence: skip to the next one while playing.
  useEffect(() => {
    if (mediaStatus !== "error" || !isPlaying) return;
    const timer = window.setTimeout(advance, ERROR_SKIP_MS);
    return () => window.clearTimeout(timer);
  }, [mediaStatus, isPlaying, advance]);

  // Preload only the next resource; the browser cache reuses already loaded media.
  useEffect(() => {
    const upcoming = sequence[index + 1];
    if (!upcoming || (upcoming.kind ?? "image") !== "image") return;
    const image = new Image();
    image.src = upcoming.mediaUrl;
  }, [sequence, index]);

  const play = useCallback(() => {
    if (!totalRef.current) return;
    setError("");
    if (completedRef.current) {
      setIndex(0);
      setCompleted(false);
      setMediaStatus("idle");
    }
    setIsPlaying(true);
  }, []);

  const pause = useCallback(() => {
    setIsPlaying(false);
    setCompleted(false);
  }, []);

  const next = useCallback(() => goTo(indexRef.current + 1), [goTo]);
  const previous = useCallback(() => goTo(indexRef.current - 1), [goTo]);
  const restart = useCallback(() => {
    goTo(0);
    setIsPlaying(false);
  }, [goTo]);
  const repeat = useCallback(() => {
    if (!totalRef.current) return;
    setIndex(0);
    setCompleted(false);
    setMediaStatus("idle");
    setError("");
    setIsPlaying(true);
  }, []);
  const selectIndex = useCallback(
    (target: number) => {
      goTo(target);
      setIsPlaying(false);
    },
    [goTo],
  );

  const markLoaded = useCallback(() => setMediaStatus("ready"), []);
  const markFailed = useCallback(() => {
    setMediaStatus("error");
    setError("No se pudo cargar el recurso visual de esta seña. Se continuará con la siguiente.");
  }, []);

  return {
    sequence,
    total,
    index,
    current,
    isPlaying,
    completed,
    speed,
    mediaStatus,
    error,
    videoRef,
    play,
    pause,
    next,
    previous,
    restart,
    repeat,
    selectIndex,
    setSpeed: setSpeedState,
    markLoaded,
    markFailed,
    handleVideoEnded: advance,
  };
}
