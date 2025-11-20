import React, { useState, useEffect } from 'react';
import { motion, PanInfo } from 'framer-motion';
import { PhotoData } from '../types';
import { Trash2 } from 'lucide-react';

interface DraggablePhotoProps {
  photo: PhotoData;
  containerRef: React.RefObject<HTMLDivElement>;
  onDelete: (id: string) => void;
  initialEject?: boolean;
  isNew?: boolean;
  onDragEnd?: (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => void;
}

export const DraggablePhoto: React.FC<DraggablePhotoProps> = ({ 
  photo, 
  containerRef, 
  onDelete, 
  initialEject = false,
  isNew = false,
  onDragEnd
}) => {
  const [isDeveloped, setIsDeveloped] = useState(!initialEject);
  const [zIndex, setZIndex] = useState(initialEject ? 50 : 10);

  useEffect(() => {
    if (initialEject) {
      const timer = setTimeout(() => {
        setIsDeveloped(true);
      }, 300); 
      return () => clearTimeout(timer);
    }
  }, [initialEject]);

  // Format Date: YY.MM.DD. HH:mm
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${year}.${month}.${day}. ${hours}:${minutes}`;
  };

  return (
    <motion.div
      drag
      dragConstraints={containerRef}
      dragMomentum={false}
      dragElastic={0.1}
      whileDrag={{ scale: 1.1, zIndex: 100, cursor: 'grabbing' }}
      onDragStart={() => setZIndex(100)}
      onDragEnd={(e, info) => {
        setZIndex(10);
        if (onDragEnd) onDragEnd(e, info);
      }}
      initial={initialEject ? { 
        y: 0, 
        scale: 0.9,
        opacity: 0 
      } : { 
        x: 0, 
        y: 0,
        rotate: photo.rotation 
      }}
      animate={initialEject ? { 
        y: -240, // Move UPWARDS out of camera slot
        opacity: 1, 
        scale: 1,
        rotate: photo.rotation
      } : {
        // If we are pinned (or just stable), we use current props or 0 if managed by absolute pos in App
        y: initialEject ? -240 : 0,
        rotate: photo.rotation
      }}
      transition={{ 
        type: "spring", 
        stiffness: 70, 
        damping: 15 
      }}
      style={{ 
        position: 'absolute',
        left: photo.x,
        top: photo.y,
        zIndex: zIndex,
      }}
      className={`group relative w-48 pb-4 bg-white shadow-xl flex flex-col items-center p-3 cursor-grab select-none 
        ${isNew ? 'ring-4 ring-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.6)]' : ''}
      `}
    >
      {/* Photo Area */}
      <div className="relative w-40 h-40 bg-[#1a1a1a] overflow-hidden mb-2">
        <img 
          src={photo.imageData} 
          alt="Memory" 
          className="w-full h-full object-cover"
          draggable={false}
        />
        
        {/* Developing overlay */}
        <div className={`absolute inset-0 bg-black pointer-events-none transition-opacity duration-[2500ms] ease-out ${isDeveloped ? 'opacity-0' : 'opacity-60'}`} />
        
        {/* Glossy reflection effect */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white to-transparent opacity-10 pointer-events-none" />
      </div>

      {/* Caption Area */}
      <div className="w-full h-8 flex items-center justify-center">
        <span className="font-['Permanent_Marker'] text-gray-700 text-sm -rotate-1 tracking-widest">
          {formatDate(photo.timestamp)}
        </span>
      </div>

      {/* Delete Button (Visible on hover) */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete(photo.id);
        }}
        className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-red-600"
        title="Delete photo"
      >
        <Trash2 size={14} />
      </button>
    </motion.div>
  );
};