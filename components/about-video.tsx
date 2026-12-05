"use client";

import { Play } from "lucide-react";
import { useRef, useState } from "react";

export default function AboutVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [showOverlay, setShowOverlay] = useState(true);
  const [showControls, setShowControls] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handlePlayClick = async () => {
    const video = videoRef.current;
    if (!video) return;

    setShowOverlay(false);
    setShowControls(true);

    try {
      await video.play();
    } catch {
      // Keep native controls available if play() is interrupted or blocked
      setShowControls(true);
    }
  };

  const handleEnded = () => {
    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
    }
    setShowControls(false);
    setShowOverlay(true);
  };

  const handlePause = () => {
    const video = videoRef.current;
    if (video && !video.ended) {
      setShowControls(true);
      setShowOverlay(false);
    }
  };

  const handleError = () => {
    setHasError(true);
    setShowOverlay(false);
    setShowControls(false);
  };

  return (
    <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-black">
      {!hasError ? (
        <>
          <video
            ref={videoRef}
            className="w-full h-full object-contain"
            poster="/images/aboutpage/about_video_poster.jpg"
            preload="metadata"
            playsInline
            controls={showControls}
            onEnded={handleEnded}
            onPause={handlePause}
            onError={handleError}
          >
            <source
              src="/images/aboutpage/about_video.mp4"
              type="video/mp4"
            />
            Your browser does not support the video tag.
          </video>

          {showOverlay && (
            <button
              type="button"
              onClick={handlePlayClick}
              aria-label="Play video"
              className="absolute inset-0 flex items-center justify-center bg-black/15 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00418d] focus-visible:ring-inset"
            >
              <span className="w-14 h-14 sm:w-20 sm:h-20 bg-[#00418d] rounded-full flex items-center justify-center shadow-lg transition-transform duration-300 ease-out hover:scale-110">
                <Play className="w-7 h-7 sm:w-10 sm:h-10 text-white fill-white ml-1" />
              </span>
            </button>
          )}
        </>
      ) : (
        <div className="relative w-full h-full">
          <img
            src="/images/aboutpage/about_video_poster.jpg"
            alt="About SkillKwiz video preview"
            width={1280}
            height={720}
            className="w-full h-full object-contain"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/55 px-4">
            <p className="text-white text-base font-medium text-center">
              Video can&apos;t be played right now
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
