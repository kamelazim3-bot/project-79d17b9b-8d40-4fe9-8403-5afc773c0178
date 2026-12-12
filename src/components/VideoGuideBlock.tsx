import {
  Captions,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Video,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { VideoSceneStage } from "@/components/VideoSceneStage";
import {
  VIDEO_GUIDE_SCENES,
  VIDEO_TOTAL_DURATION_SEC,
  type VideoGuideScene,
} from "@/data/fobtGuide";
import { cn } from "@/lib/utils";

const PLAYBACK_SPEEDS = [0.75, 1, 1.25] as const;

function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function getSceneIndexAtTime(timeSec: number): number {
  const idx = VIDEO_GUIDE_SCENES.findIndex(
    (scene) => timeSec >= scene.startSec && timeSec < scene.endSec,
  );
  if (idx !== -1) {
    return idx;
  }
  return VIDEO_GUIDE_SCENES.length - 1;
}

export function VideoGuideBlock() {
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [showCaptions, setShowCaptions] = useState(true);
  const [narrationEnabled, setNarrationEnabled] = useState(true);
  const [speedIndex, setSpeedIndex] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const lastSpokenSceneRef = useRef<string | null>(null);
  const speed = PLAYBACK_SPEEDS[speedIndex] ?? 1;

  const activeSceneIndex = getSceneIndexAtTime(currentTime);
  const activeScene: VideoGuideScene | undefined =
    VIDEO_GUIDE_SCENES[activeSceneIndex] ?? VIDEO_GUIDE_SCENES[0];
  const isEnded = hasStarted && !isPlaying && currentTime >= VIDEO_TOTAL_DURATION_SEC - 0.05;

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakScene = useCallback(
    (scene: VideoGuideScene, rate: number, interrupt: boolean) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      if (interrupt) {
        window.speechSynthesis.cancel();
      }
      const utterance = new SpeechSynthesisUtterance(scene.narration);
      utterance.lang = "he-IL";
      utterance.rate = rate;
      const voices = window.speechSynthesis.getVoices();
      const hebrewVoice = voices.find((v) => v.lang.toLowerCase().startsWith("he"));
      if (hebrewVoice) {
        utterance.voice = hebrewVoice;
      }
      window.speechSynthesis.speak(utterance);
    },
    [],
  );

  // Continuous playback loop driven by requestAnimationFrame
  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    let rafId = 0;
    let lastTimestamp: number | null = null;

    const tick = (timestamp: number) => {
      if (lastTimestamp !== null) {
        const deltaSec = ((timestamp - lastTimestamp) / 1000) * speed;
        setCurrentTime((prev) => {
          const next = prev + deltaSec;
          if (next >= VIDEO_TOTAL_DURATION_SEC) {
            setIsPlaying(false);
            return VIDEO_TOTAL_DURATION_SEC;
          }
          return next;
        });
      }
      lastTimestamp = timestamp;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying, speed]);

  // Sync optional Hebrew narration continuously without cutting sentences mid-word
  useEffect(() => {
    if (!isPlaying || !narrationEnabled || !activeScene) {
      stopSpeech();
      lastSpokenSceneRef.current = null;
      return;
    }

    if (lastSpokenSceneRef.current !== activeScene.id) {
      const isInitialOrAfterSeek = lastSpokenSceneRef.current === null;
      lastSpokenSceneRef.current = activeScene.id;
      speakScene(activeScene, speed, isInitialOrAfterSeek);
    }
  }, [activeScene, isPlaying, narrationEnabled, speakScene, speed, stopSpeech]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  // Track fullscreen changes
  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  if (!activeScene) {
    return null;
  }

  const totalProgressPercent = (currentTime / VIDEO_TOTAL_DURATION_SEC) * 100;

  const handleTogglePlay = () => {
    if (currentTime >= VIDEO_TOTAL_DURATION_SEC - 0.1) {
      setCurrentTime(0);
      lastSpokenSceneRef.current = null;
      setHasStarted(true);
      setIsPlaying(true);
      return;
    }
    setHasStarted(true);
    setIsPlaying((prev) => !prev);
  };

  const handleRestart = () => {
    stopSpeech();
    lastSpokenSceneRef.current = null;
    setCurrentTime(0);
    setHasStarted(true);
    setIsPlaying(true);
  };

  const handleJumpToScene = (index: number, autoPlay = true) => {
    const target = VIDEO_GUIDE_SCENES[index];
    if (!target) {
      return;
    }
    stopSpeech();
    lastSpokenSceneRef.current = null;
    setCurrentTime(target.startSec + 0.01);
    setHasStarted(true);
    if (autoPlay) {
      setIsPlaying(true);
    }
  };

  const handleSeek = (nextTime: number) => {
    const clamped = Math.min(VIDEO_TOTAL_DURATION_SEC, Math.max(0, nextTime));
    stopSpeech();
    lastSpokenSceneRef.current = null;
    setCurrentTime(clamped);
    setHasStarted(true);
  };

  const handleToggleFullscreen = async () => {
    if (typeof document === "undefined" || !playerContainerRef.current) {
      return;
    }
    try {
      if (!document.fullscreenElement) {
        await playerContainerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be unavailable in embedded previews; ignore silently.
    }
  };

  const handleCycleSpeed = () => {
    setSpeedIndex((prev) => (prev + 1) % PLAYBACK_SPEEDS.length);
  };

  return (
    <div
      id="video"
      className="mt-14 scroll-mt-24 overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
    >
      {/* Header bar — completely brand-neutral */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/80 bg-background/60 px-6 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Video className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-wide text-primary">
              סרטון הדרכה למטופל
            </p>
            <h3 className="text-xl font-bold text-foreground sm:text-2xl">
              צפו בהדרכה המונפשת: כך מבצעים את הבדיקה בבית
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1">
            <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>{formatTime(VIDEO_TOTAL_DURATION_SEC)} דקות</span>
          </span>
          <span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1">
            7 שלבים ברורים
          </span>
        </div>
      </div>

      {/* Player + synchronized chapters */}
      <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-12">
        {/* Main 16:9 video player */}
        <div className="flex flex-col lg:col-span-8">
          <div
            ref={playerContainerRef}
            className="flex flex-col overflow-hidden rounded-xl border border-border bg-slate-950 shadow-sm"
          >
            {/* 16:9 animated visual stage */}
            <div className="relative aspect-video w-full overflow-hidden">
              <VideoSceneStage currentTime={currentTime} activeScene={activeScene} />

              {/* Initial poster play overlay */}
              {!hasStarted && (
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label="הפעלת סרטון ההדרכה לביצוע בדיקת דם סמוי בצואה"
                  className="group absolute inset-0 z-20 flex cursor-pointer flex-col items-center justify-center bg-slate-950/38 px-4 text-center backdrop-blur-[1px] transition-colors hover:bg-slate-950/46 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-white/30 transition-transform duration-200 group-hover:scale-105 sm:h-20 sm:w-20">
                    <Play
                      className="h-7 w-7 translate-x-0.5 fill-current sm:h-8 sm:w-8"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-4 rounded-full bg-slate-950/75 px-4 py-1.5 text-sm font-semibold text-white shadow-xs backdrop-blur-xs sm:text-base">
                    לחצו להפעלת סרטון ההדרכה ({formatTime(VIDEO_TOTAL_DURATION_SEC)})
                  </span>
                </button>
              )}

              {/* End-of-video replay overlay */}
              {isEnded && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/55 px-4 text-center backdrop-blur-[2px]">
                  <p className="font-display text-2xl font-bold text-white sm:text-3xl">
                    סיימתם לצפות בהדרכה
                  </p>
                  <p className="mt-1.5 text-sm text-white/85 sm:text-base">
                    ניתן לחזור על הסרטון או לבחור שלב מסוים מהרשימה
                  </p>
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-md transition-colors hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>צפייה חוזרת מתחילת הסרטון</span>
                  </button>
                </div>
              )}

              {/* Click-to-toggle play/pause on stage once started */}
              {hasStarted && !isEnded && (
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? "השהיית הסרטון" : "המשך ניגון הסרטון"}
                  className="absolute inset-0 z-10 cursor-pointer bg-transparent focus-visible:outline-hidden"
                />
              )}

              {/* On-screen Hebrew captions */}
              {showCaptions && hasStarted && !isEnded && (
                <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex justify-center sm:inset-x-6 sm:bottom-4">
                  <p className="max-w-2xl rounded-lg bg-slate-950/82 px-3.5 py-2 text-center text-xs leading-relaxed font-medium text-white shadow-md backdrop-blur-xs sm:px-4 sm:text-sm md:text-base">
                    {activeScene.caption}
                  </p>
                </div>
              )}
            </div>

            {/* Video player control bar */}
            <div className="border-t border-white/10 bg-slate-950 px-3.5 py-3 text-white sm:px-4">
              {/* Timeline scrubber (LTR for standard video progress direction) */}
              <div dir="ltr" className="relative flex items-center">
                <div className="pointer-events-none absolute inset-x-0 h-1.5 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-teal-400"
                    style={{ width: `${totalProgressPercent}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={VIDEO_TOTAL_DURATION_SEC}
                  step={0.1}
                  value={currentTime}
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  aria-label="ציר הזמן של סרטון ההדרכה"
                  className="relative z-10 h-4 w-full cursor-pointer appearance-none bg-transparent accent-teal-400"
                />
              </div>

              {/* Control buttons row */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label={isPlaying ? "השהה" : "נגן"}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-teal-400"
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Play className="h-4 w-4 translate-x-0.5 fill-current" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleRestart}
                    aria-label="התחל מחדש"
                    title="התחל מחדש"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-teal-400"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleJumpToScene(Math.max(0, activeSceneIndex - 1))}
                    disabled={activeSceneIndex === 0}
                    aria-label="לשלב הקודם"
                    title="לשלב הקודם"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-white/85 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleJumpToScene(
                        Math.min(VIDEO_GUIDE_SCENES.length - 1, activeSceneIndex + 1),
                      )
                    }
                    disabled={activeSceneIndex === VIDEO_GUIDE_SCENES.length - 1}
                    aria-label="לשלב הבא"
                    title="לשלב הבא"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-white/85 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <span
                    dir="ltr"
                    className="ms-1 font-mono text-xs tabular-nums text-white/80"
                  >
                    {formatTime(currentTime)} / {formatTime(VIDEO_TOTAL_DURATION_SEC)}
                  </span>
                </div>

                <div className="flex items-center gap-1 sm:gap-1.5">
                  <button
                    type="button"
                    onClick={() => setNarrationEnabled((prev) => !prev)}
                    aria-label={narrationEnabled ? "השתק קריינות" : "הפעל קריינות"}
                    title={narrationEnabled ? "קריינות פעילה" : "קריינות מושתקת"}
                    className={cn(
                      "inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors",
                      narrationEnabled
                        ? "bg-white/12 text-white hover:bg-white/20"
                        : "text-white/65 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    {narrationEnabled ? (
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">קריינות</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCaptions((prev) => !prev)}
                    aria-label={showCaptions ? "הסתר כתוביות" : "הצג כתוביות"}
                    title={showCaptions ? "כתוביות פעילות" : "כתוביות כבויות"}
                    className={cn(
                      "inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors",
                      showCaptions
                        ? "bg-white/12 text-white hover:bg-white/20"
                        : "text-white/65 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    <Captions className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">כתוביות</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCycleSpeed}
                    aria-label={`מהירות ניגון ${speed}x`}
                    title="שינוי מהירות ניגון"
                    className="inline-flex h-8 cursor-pointer items-center justify-center rounded-md px-2 font-mono text-xs font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    {speed}x
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    aria-label={isFullscreen ? "יציאה ממסך מלא" : "מסך מלא"}
                    title={isFullscreen ? "יציאה ממסך מלא" : "מסך מלא"}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-white/85 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Maximize2 className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Active step tip strip below the player */}
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-border/80 bg-background/70 px-4 py-3 text-sm text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <p className="leading-relaxed">
              <span className="font-semibold text-foreground">דגש חשוב ({activeScene.stepLabel}): </span>
              {activeScene.tip}
            </p>
          </div>
        </div>

        {/* Interactive chapter playlist */}
        <div className="flex flex-col lg:col-span-4">
          <p className="text-sm font-bold text-foreground">פרקי הסרטון — לחצו למעבר לשלב:</p>
          <ol className="mt-3 space-y-2">
            {VIDEO_GUIDE_SCENES.map((scene, index) => {
              const isActive = index === activeSceneIndex;
              return (
                <li key={scene.id}>
                  <button
                    type="button"
                    onClick={() => handleJumpToScene(index)}
                    aria-current={isActive ? "step" : undefined}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-right transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                      isActive
                        ? "border-primary bg-primary/8 text-foreground shadow-2xs"
                        : "border-border/80 bg-background/50 text-muted-foreground hover:border-primary/40 hover:bg-accent/60 hover:text-foreground",
                    )}
                  >
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "text-xs font-bold",
                          isActive ? "text-primary" : "text-muted-foreground",
                        )}
                      >
                        {scene.stepLabel}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold">{scene.title}</p>
                    </div>
                    <span
                      dir="ltr"
                      className={cn(
                        "shrink-0 font-mono text-xs tabular-nums",
                        isActive ? "font-bold text-primary" : "text-muted-foreground/80",
                      )}
                    >
                      {formatTime(scene.startSec)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
