import { useEffect, useRef, useState, useCallback } from 'react';

export const useWebcam = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startWebcam = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: "user"
          },
          audio: false,
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            setIsReady(true);
            videoRef.current?.play().catch(e => console.error("Play error:", e));
          };
        }
      } catch (err) {
        console.error("Error accessing webcam:", err);
        setError("Could not access camera. Please check permissions.");
      }
    };

    startWebcam();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const captureImage = useCallback((): string | null => {
    if (!videoRef.current || !isReady) return null;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    // Capture a square crop from the center
    const size = Math.min(video.videoWidth, video.videoHeight);
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Calculate crop position to center
    const xOffset = (video.videoWidth - size) / 2;
    const yOffset = (video.videoHeight - size) / 2;

    // Reset transform to ensure clean state
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Vertical Flip + Horizontal Mirror (180 degree rotation)
    // Move origin to bottom-right corner
    ctx.translate(size, size);
    // Scale -1, -1 flips both axes
    ctx.scale(-1, -1);

    ctx.drawImage(
      video,
      xOffset, yOffset, size, size,
      0, 0, size, size
    );

    return canvas.toDataURL('image/jpeg', 0.9);
  }, [isReady]);

  return { videoRef, error, isReady, captureImage };
};