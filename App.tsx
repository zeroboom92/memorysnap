import React, { useState, useRef } from 'react';
import { useWebcam } from './hooks/useWebcam';
import { PolaroidCamera } from './components/PolaroidCamera';
import { DraggablePhoto } from './components/DraggablePhoto';
import { CorkBoard } from './components/CorkBoard';
import { PhotoData } from './types';
import { Info, ChevronLeft, ChevronRight, HelpCircle, X } from 'lucide-react';
import { PanInfo } from 'framer-motion';

const App: React.FC = () => {
  const { videoRef, isReady, captureImage, error } = useWebcam();
  
  // Photos: both pinned (on board) and unpinned (on desk)
  const [photos, setPhotos] = useState<PhotoData[]>([]);
  const [ejectingPhotoId, setEjectingPhotoId] = useState<string | null>(null);
  const [lastPhotoId, setLastPhotoId] = useState<string | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isBoardOpen, setIsBoardOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  
  const mainContainerRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  const toggleBoard = () => setIsBoardOpen(!isBoardOpen);

  const playShutterSound = () => {
    // Placeholder for sound
  };

  const handleCapture = () => {
    const imageData = captureImage();
    if (imageData) {
      playShutterSound();
      
      setIsFlashing(true);
      setTimeout(() => setIsFlashing(false), 150);

      const newId = crypto.randomUUID();
      
      // Position centered on the screen (Desk area)
      // We start slightly above center so it ejects "out" of the camera slot
      const startX = (window.innerWidth / 2) - 96; // 96 is half of w-48 (192px)
      const startY = (window.innerHeight / 2) - 140; 

      const newPhoto: PhotoData = {
        id: newId,
        timestamp: Date.now(),
        imageData,
        rotation: (Math.random() * 6) - 3, 
        x: startX,
        y: startY,
        isPinned: false
      };

      setPhotos((prev) => [...prev, newPhoto]);
      setEjectingPhotoId(newId);
      setLastPhotoId(newId);

      // Automatically open the board so the user can pin the photo
      setIsBoardOpen(true);

      setTimeout(() => {
        setEjectingPhotoId(null);
      }, 1200);
    }
  };

  const handleDelete = (id: string) => {
    setPhotos((prev) => prev.filter(p => p.id !== id));
    if (lastPhotoId === id) setLastPhotoId(null);
  };

  // Handle drag end to check if dropped on board
  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo, photoId: string) => {
    // Only process if dragging an unpinned photo onto the open board
    const photo = photos.find(p => p.id === photoId);
    if (!photo || photo.isPinned || !isBoardOpen || !boardRef.current) return;

    const boardRect = boardRef.current.getBoundingClientRect();
    const dropX = info.point.x;
    
    // Check if dropped within the visible board area
    if (dropX >= boardRect.left) {
      // Calculate new relative position inside the board
      // We center it loosely where the mouse is, relative to board container
      const relativeX = info.point.x - boardRect.left - 96; // Center anchor
      const relativeY = info.point.y - boardRect.top - 120;

      setPhotos(prev => prev.map(p => {
        if (p.id === photoId) {
          return {
            ...p,
            isPinned: true,
            x: relativeX,
            y: relativeY,
            rotation: (Math.random() * 10) - 5 // Re-randomize tilt slightly
          };
        }
        return p;
      }));
      
      // Remove highlight if pinned
      if (photoId === lastPhotoId) {
          setLastPhotoId(null);
      }
    }
  };

  // Calculate pinned memories count
  const memoryCount = photos.filter(p => p.isPinned).length;

  return (
    <div 
      ref={mainContainerRef}
      className="flex h-screen w-screen bg-[#2a2a2a] overflow-hidden relative"
    >
      {/* Global Flash Overlay */}
      {isFlashing && (
        <div className="fixed inset-0 bg-white z-[9999] pointer-events-none mix-blend-hard-light" />
      )}

      {/* Help Overlay - No blur, just floating elements */}
      {showHelp && (
        <div className="fixed inset-0 z-[100] font-['Permanent_Marker'] text-white pointer-events-auto" onClick={() => setShowHelp(false)}>
          {/* Close Button */}
          <button 
            onClick={() => setShowHelp(false)}
            className="absolute top-8 right-8 p-2 bg-black/20 hover:bg-red-500/80 rounded-full transition-colors"
          >
            <X size={32} />
          </button>

          {/* Help Item: Shutter (Bottom Right of Center) */}
          {/* Moved further right to clear scaled camera. Arrow points Left. */}
          <div className="absolute top-1/2 left-1/2 translate-x-[280px] sm:translate-x-[320px] translate-y-[160px] flex items-center gap-2 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">
             <svg width="80" height="40" viewBox="0 0 80 40" className="stroke-white fill-none stroke-[3px] rotate-12">
               {/* Arrow pointing Left */}
               <path d="M75,20 L5,20 M15,10 L5,20 L15,30" />
             </svg>
             <div className="text-3xl whitespace-nowrap">사진찍기</div>
          </div>

          {/* Help Item: Timer (Top Right of Center) */}
          {/* Moved further right. Arrow points Left. */}
          <div className="absolute top-1/2 left-1/2 translate-x-[260px] sm:translate-x-[300px] -translate-y-[120px] flex items-center gap-2 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">
             <svg width="80" height="40" viewBox="0 0 80 40" className="stroke-white fill-none stroke-[3px] -rotate-12">
               {/* Arrow pointing Left */}
               <path d="M75,20 L5,20 M15,10 L5,20 L15,30" />
             </svg>
             <div className="text-3xl pl-2 whitespace-nowrap">타이머설정</div>
          </div>

          {/* Help Item: Gallery (Right Edge) */}
          <div className="absolute top-1/2 right-16 -translate-y-12 flex items-center gap-4 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">
             <div className="text-3xl whitespace-nowrap">갤러리보기</div>
             <svg width="80" height="40" viewBox="0 0 80 40" className="stroke-white fill-none stroke-[3px]">
               <path d="M0,20 L70,20 M60,10 L70,20 L60,30" />
             </svg>
          </div>
        </div>
      )}

      {/* Top Left Controls - Usage Button Moved Here */}
      <div className="absolute top-6 left-6 z-50 flex gap-4">
        <button 
          onClick={() => setShowHelp(true)}
          className="bg-white/10 hover:bg-white/20 text-white p-3 rounded-full backdrop-blur-md transition-colors shadow-lg border border-white/10 group"
          title="사용법"
        >
          <HelpCircle size={24} className="group-hover:scale-110 transition-transform" />
        </button>
      </div>

      {/* BACKGROUND: Desk / Table Texture */}
      <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')] z-0"></div>

      {/* CENTER: Camera Station */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none">
        <div className="pointer-events-auto flex flex-col items-center">
            <div className="mb-2 text-center">
                {/* Spacer if needed */}
            </div>
            
            <PolaroidCamera 
                videoRef={videoRef} 
                onCapture={handleCapture} 
                isReady={isReady} 
                isFlashing={isFlashing}
            />

             {/* Instructions / Status / Memory Count */}
            <div className="mt-20 text-center text-gray-400 text-sm bg-black/40 py-2 px-6 rounded-full backdrop-blur-md shadow-lg border border-white/5 transition-all hover:bg-black/50">
                {error ? (
                    <span className="text-red-400 flex items-center gap-2 justify-center">
                        <Info size={16} /> {error}
                    </span>
                ) : (
                    <p className="font-['Permanent_Marker'] tracking-wider text-base">
                        우리의 추억 <span className="text-yellow-400 text-lg mx-1">{memoryCount}</span>개
                    </p>
                )}
            </div>
        </div>
      </div>

      {/* LAYER: Unpinned Photos (Floating on Desk) */}
      <div className="absolute inset-0 z-40 overflow-hidden pointer-events-none">
        {photos.filter(p => !p.isPinned).map((photo) => (
            <div key={photo.id} className="pointer-events-auto">
                <DraggablePhoto 
                    photo={photo} 
                    containerRef={mainContainerRef}
                    onDelete={handleDelete}
                    initialEject={photo.id === ejectingPhotoId}
                    isNew={photo.id === lastPhotoId}
                    // Pass drag listener to detect drop on board
                    onDragEnd={(e, info) => handleDragEnd(e, info, photo.id)}
                />
            </div>
        ))}
      </div>

      {/* RIGHT: Collapsible Cork Board */}
      <div 
        ref={boardRef}
        className={`fixed top-0 right-0 h-full shadow-2xl transition-transform duration-500 ease-in-out z-30 flex ${isBoardOpen ? 'translate-x-0' : 'translate-x-[100%]'}`}
        style={{ width: '80vw' }}
      >
        {/* Toggle Tab */}
        <button 
            onClick={toggleBoard}
            className="absolute top-1/2 -left-12 w-12 h-24 bg-[#5c3a21] rounded-l-xl flex items-center justify-center text-[#d6a770] shadow-[-4px_0_10px_rgba(0,0,0,0.3)] border-l border-y border-[#3e2614] cursor-pointer hover:bg-[#4a2e1a] transition-colors"
            title={isBoardOpen ? "Close Gallery" : "Open Gallery"}
        >
            {isBoardOpen ? <ChevronRight size={32} /> : <ChevronLeft size={32} />}
        </button>

        {/* The Board Content */}
        <div className="w-full h-full relative bg-[#d6a770]">
             <CorkBoard>
                {/* Drop Zone Hint */}
                {photos.filter(p => p.isPinned).length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-40 pointer-events-none">
                        <div className="border-4 border-dashed border-[#5c3a21] rounded-3xl p-12 text-[#5c3a21] font-bold text-2xl rotate-[-2deg] text-center">
                            DRAG PHOTOS<br/>HERE
                        </div>
                    </div>
                )}

                {/* Pinned Photos Container */}
                <div className="absolute inset-0 overflow-hidden" ref={boardRef}> 
                    {photos.filter(p => p.isPinned).map((photo) => (
                         <DraggablePhoto 
                            key={photo.id} 
                            photo={photo} 
                            containerRef={boardRef} // Constrain to board
                            onDelete={handleDelete}
                            initialEject={false}
                            isNew={false} // Pinned photos are not "new"
                        />
                    ))}
                </div>
             </CorkBoard>
        </div>
      </div>

    </div>
  );
};

export default App;