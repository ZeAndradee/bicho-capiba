"use client";

import { useEffect, useRef } from "react";
import styles from "./EventsLoopVideo.module.css";

export default function EventsLoopVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (reducedMotion.matches) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };

    sync();
    reducedMotion.addEventListener("change", sync);
    return () => reducedMotion.removeEventListener("change", sync);
  }, []);

  return (
    <div className={styles.wrapper} aria-hidden>
      <video
        ref={videoRef}
        className={styles.video}
        src="/videos/EventsLoop.mp4"
        width={1080}
        height={1080}
        muted
        loop
        playsInline
        preload="auto"
      />
    </div>
  );
}
