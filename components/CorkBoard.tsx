import React from 'react';

export const CorkBoard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="w-full h-full relative overflow-hidden shadow-inner box-border border-l-8 border-[#8B4513]/50">
      {/* Realistic Cork Pattern using CSS gradients */}
      <div 
        className="absolute inset-0 w-full h-full opacity-90"
        style={{
            backgroundColor: '#d6a770',
            backgroundImage: `
                radial-gradient(rgba(139, 69, 19, 0.3) 2px, transparent 2.5px),
                radial-gradient(rgba(139, 69, 19, 0.3) 2px, transparent 2.5px)
            `,
            backgroundSize: '34px 34px',
            backgroundPosition: '0 0, 17px 17px'
        }}
      ></div>
      
      {/* Noise Texture Overlay for realism */}
      <div className="absolute inset-0 opacity-30 pointer-events-none" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.4'/%3E%3C/svg%3E")`
      }}></div>

      {/* Shadow Vignette */}
      <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.4)] pointer-events-none"></div>

      {/* Content Container */}
      <div className="relative w-full h-full z-10">
        {children}
      </div>
    </div>
  );
};