import React, { useState, useEffect } from 'react';
import { Camera, Zap, Timer } from 'lucide-react';

interface PolaroidCameraProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  onCapture: () => void;
  isReady: boolean;
  isFlashing?: boolean;
}

type TimerDuration = 0 | 3 | 5 | 10;

export const PolaroidCamera: React.FC<PolaroidCameraProps> = ({ videoRef, onCapture, isReady, isFlashing = false }) => {
  const [isPressed, setIsPressed] = useState(false);
  const [timerMode, setTimerMode] = useState<TimerDuration>(0);
  const [countdown, setCountdown] = useState<number | null>(null);

  const toggleTimer = () => {
    setTimerMode(prev => {
      if (prev === 0) return 3;
      if (prev === 3) return 5;
      if (prev === 5) return 10;
      return 0;
    });
  };

  const handleShutterPress = () => {
    if (!isReady || countdown !== null) return; // Prevent double click

    setIsPressed(true);
    setTimeout(() => setIsPressed(false), 150);

    if (timerMode === 0) {
      onCapture();
    } else {
      // Start Countdown
      setCountdown(timerMode);
    }
  };

  useEffect(() => {
    if (countdown === null) return;

    if (countdown > 0) {
      const timerId = setTimeout(() => {
        setCountdown(prev => (prev !== null ? prev - 1 : null));
      }, 1000);
      return () => clearTimeout(timerId);
    } else if (countdown === 0) {
      // Time's up!
      onCapture();
      setCountdown(null);
    }
  }, [countdown, onCapture]);

  return (
    <div className="relative w-[320px] flex flex-col items-center select-none transform scale-[1.4] sm:scale-[1.8] origin-center transition-transform">
      
      {/* Ejection Slot */}
      <div className="w-48 h-2 bg-black/80 rounded-full mb-[-1px] z-0 translate-y-4 shadow-lg"></div>

      {/* Camera Body - Top Section */}
      <div className="w-full bg-[#fdfbf7] rounded-t-3xl p-6 shadow-[0_10px_20px_rgba(0,0,0,0.2)] z-10 relative border-b-4 border-gray-200">
        
        {/* BRANDING TEXT */}
        <div className="absolute top-5 left-0 w-full text-center">
            <h2 className="font-['Permanent_Marker'] text-2xl text-gray-600 tracking-widest opacity-90 transform -rotate-1">
                Memory Snap
            </h2>
        </div>

        {/* Flash Unit */}
        <div className="absolute top-14 left-6 w-24 h-16 bg-[#3a3a3a] rounded-lg border-4 border-gray-400 flex items-center justify-center shadow-inner overflow-hidden">
          <div className="w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-30 absolute"></div>
          <div className={`w-16 h-8 bg-[#5a5a5a] rounded-md relative overflow-hidden transition-all duration-100 ${isFlashing ? 'brightness-200 bg-white shadow-[0_0_30px_rgba(255,255,255,0.8)]' : ''}`}>
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent transform -skew-x-12"></div>
          </div>
          <Zap size={16} className={`text-yellow-400 absolute top-1 right-1 opacity-50 ${isFlashing ? 'text-white' : ''}`} />
        </div>

        {/* Viewfinder (Decorative) */}
        <div className="absolute top-16 right-8 w-12 h-10 bg-[#111] rounded-md border-2 border-gray-500 shadow-inner">
          <div className="w-full h-full bg-gradient-to-br from-black to-gray-800 opacity-80"></div>
        </div>

        {/* Timer Toggle Button */}
        <button 
          onClick={toggleTimer}
          className="absolute top-28 right-8 flex flex-col items-center gap-1 group"
          title="Set Timer"
        >
          <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${timerMode > 0 ? 'bg-green-100 border-green-500 text-green-700' : 'bg-gray-200 border-gray-400 text-gray-400'}`}>
            <Timer size={14} />
          </div>
          <span className="text-[10px] font-bold text-gray-500">{timerMode > 0 ? `${timerMode}s` : 'OFF'}</span>
        </button>
        
        {/* Rainbow Stripe */}
        <div className="mt-24 w-full flex h-6 shadow-sm">
          <div className="flex-1 bg-[#e6344a]"></div> {/* Red */}
          <div className="flex-1 bg-[#f57e2a]"></div> {/* Orange */}
          <div className="flex-1 bg-[#ffce00]"></div> {/* Yellow */}
          <div className="flex-1 bg-[#4d9e57]"></div> {/* Green */}
          <div className="flex-1 bg-[#2d73b9]"></div> {/* Blue */}
        </div>
      </div>

      {/* Camera Body - Bottom Section */}
      <div className="w-full bg-[#f4f1ea] h-48 rounded-b-3xl relative shadow-[0_20px_40px_rgba(0,0,0,0.4),inset_0_-10px_20px_rgba(0,0,0,0.1)] z-20 flex justify-center">
        
        {/* Lens Housing */}
        <div className="absolute -top-12 w-48 h-48 bg-[#222] rounded-full border-[6px] border-[#d1cfca] shadow-2xl flex items-center justify-center overflow-hidden">
          
          {/* Mechanical Lens Details */}
          <div className="w-44 h-44 rounded-full border-2 border-[#444] bg-[#1a1a1a] flex items-center justify-center relative">
            <div className="absolute inset-0 rounded-full border border-gray-700 opacity-50"></div>
            
            {/* The Webcam Feed (The actual lens) */}
            <div className="w-36 h-36 rounded-full overflow-hidden relative border-4 border-[#111] shadow-inner bg-black group">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover"
                // scale(-1, -1) flips both horizontally and vertically (180 rotation)
                style={{ transform: 'scale(-1, -1)' }} 
              />
              {/* Lens Glare */}
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 via-transparent to-purple-500/10 pointer-events-none rounded-full"></div>
              <div className="absolute top-4 right-8 w-8 h-4 bg-white/20 rounded-full transform -rotate-45 blur-sm"></div>

              {/* Countdown Overlay */}
              {countdown !== null && countdown > 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-50">
                  <span className="text-6xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] animate-pulse font-mono">
                    {countdown}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Shutter Button */}
        <button
          onClick={handleShutterPress}
          disabled={!isReady}
          className={`absolute bottom-8 right-8 w-16 h-16 rounded-full border-4 border-[#d1cfca] shadow-[0_4px_0_#bbb] active:shadow-none active:translate-y-1 transition-all flex items-center justify-center group
            ${isPressed ? 'bg-red-700 translate-y-1 shadow-none' : 'bg-red-600'}
          `}
          aria-label="Take Photo"
        >
          <div className="w-12 h-12 rounded-full border-2 border-red-400/30 bg-gradient-to-br from-red-500 to-red-700"></div>
          <Camera className="absolute text-white/30 w-6 h-6 group-hover:text-white/50 transition-colors" />
        </button>

        {/* Roller/Eject Mechanism Detail */}
        <div className="absolute bottom-4 left-8 flex gap-1">
           <div className="w-1 h-12 bg-gray-300 rounded-full"></div>
           <div className="w-1 h-12 bg-gray-300 rounded-full"></div>
           <div className="w-1 h-12 bg-gray-300 rounded-full"></div>
        </div>
      </div>
      
      {/* Shadow underneath */}
      <div className="absolute -bottom-4 w-[280px] h-8 bg-black/30 blur-xl rounded-[100%] z-0"></div>
    </div>
  );
};