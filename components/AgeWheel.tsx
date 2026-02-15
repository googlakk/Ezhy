
import React, { useState, useRef, useEffect, useCallback } from 'react';

interface AgeWheelProps {
  selectedAge: number;
  onChange: (age: number) => void;
}

const RANGES = [
  { label: '3-10', val: 7 },
  { label: '11-15', val: 13 },
  { label: '16-25', val: 20 },
  { label: '25-50', val: 35 },
  { label: '50+', val: 60 }
];

const AgeWheel: React.FC<AgeWheelProps> = ({ selectedAge, onChange }) => {
  const [isDragging, setIsDragging] = useState(false);
  const wheelRef = useRef<HTMLDivElement>(null);
  
  // Calculate degrees per segment: 360 / 5 = 72
  const segmentAngle = 72;

  // Find initial index based on value
  const currentIndex = RANGES.findIndex(r => r.val === selectedAge);
  const safeInitialIndex = currentIndex === -1 ? 2 : currentIndex;

  // Rotation logic
  const [rotation, setRotation] = useState(-safeInitialIndex * segmentAngle);

  // Sync rotation if selectedAge changes from outside (e.g., buttons)
  useEffect(() => {
    const index = RANGES.findIndex(r => r.val === selectedAge);
    if (index !== -1) {
      setRotation(-index * segmentAngle);
    }
  }, [selectedAge, segmentAngle]);

  const updateAgeFromRotation = useCallback((currentRotation: number) => {
    let normalized = (-currentRotation) % 360;
    if (normalized < 0) normalized += 360;
    
    const index = Math.round(normalized / segmentAngle) % RANGES.length;
    const selectedRange = RANGES[index];
    
    if (selectedRange.val !== selectedAge) {
      onChange(selectedRange.val);
    }
  }, [selectedAge, onChange, segmentAngle]);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !wheelRef.current) return;

    const rect = wheelRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
    const newRot = angle + 90;
    setRotation(newRot);
    updateAgeFromRotation(newRot);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    
    let normalized = (-rotation) % 360;
    if (normalized < 0) normalized += 360;
    const index = Math.round(normalized / segmentAngle) % RANGES.length;
    setRotation(-index * segmentAngle);
  };

  const handleStep = (direction: number) => {
    const newIndex = (currentIndex + direction + RANGES.length) % RANGES.length;
    onChange(RANGES[newIndex].val);
  };

  const currentLabel = RANGES.find(r => r.val === selectedAge)?.label || '...';

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative flex items-center justify-center gap-6">
        
        {/* Step Left Button */}
        <button 
          onClick={() => handleStep(-1)}
          className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm border-2 border-orange-200 text-orange-600 flex items-center justify-center hover:bg-orange-50 active:scale-90 transition-all shadow-md z-10"
          title="Previous Age Group"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 stroke-[3px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="relative w-64 h-64 flex items-center justify-center">
          {/* Selection Marker (Fixed at top) */}
          <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 z-30 pointer-events-none">
            <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[18px] border-t-orange-700 drop-shadow-md"></div>
          </div>

          {/* The Rotating Wheel */}
          <div
            ref={wheelRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            style={{ transform: `rotate(${rotation}deg)` }}
            className={`relative w-56 h-56 rounded-full border-[10px] border-orange-600 bg-orange-500 shadow-2xl transition-transform ${isDragging ? 'duration-75' : 'duration-500'} ease-out cursor-grab active:cursor-grabbing flex items-center justify-center touch-none overflow-visible`}
          >
            {/* Range Segments / Interaction areas */}
            {RANGES.map((range, index) => {
              const angle = index * segmentAngle;
              const isActive = currentIndex === index;
              
              return (
                <div
                  key={`label-${range.label}`}
                  onClick={(e) => {
                    if (!isDragging) {
                      e.stopPropagation();
                      onChange(range.val);
                    }
                  }}
                  className={`absolute flex items-center justify-center cursor-pointer group transition-all duration-300 ${
                    isActive ? 'scale-125 z-20' : 'hover:scale-110'
                  }`}
                  style={{
                    transform: `rotate(${angle}deg) translateY(-85px) rotate(${-angle - rotation}deg)`,
                    width: '60px',
                    height: '40px'
                  }}
                >
                  <div className={`px-2 py-1 rounded-lg font-black text-base select-none transition-colors ${
                    isActive 
                      ? 'bg-white text-orange-600 shadow-lg' 
                      : 'text-orange-100 group-hover:text-white'
                  }`}>
                    {range.label}
                  </div>
                </div>
              );
            })}

            {/* Background Glow for Active Segment */}
            <div 
              className="absolute w-full h-full rounded-full opacity-20 pointer-events-none"
              style={{
                background: `conic-gradient(from -36deg, transparent 0deg, white 36deg, transparent 72deg)`,
                transform: `rotate(${currentIndex * segmentAngle}deg)`
              }}
            />

            {/* Dividers */}
            {[0, 1, 2, 3, 4].map((i) => (
              <div 
                key={`divider-${i}`} 
                className="absolute w-full h-[2px] bg-orange-700/30" 
                style={{ transform: `rotate(${i * segmentAngle + segmentAngle / 2}deg)` }}
              ></div>
            ))}

            {/* Center decorative circle */}
            <div className="absolute w-24 h-24 rounded-full bg-orange-600 border-4 border-orange-400 shadow-[inset_0_2px_10px_rgba(0,0,0,0.2)] flex items-center justify-center z-10">
               <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center overflow-hidden"
                    style={{ transform: `rotate(${-rotation}deg)` }}>
                 <div className="animate-pulse absolute inset-0 bg-white/10 rounded-full blur-md"></div>
                 <span className="relative text-white font-black text-xl drop-shadow-md">{currentLabel}</span>
               </div>
            </div>
          </div>

          {/* Outer Ring Decor */}
          <div className="absolute w-64 h-64 rounded-full border-4 border-orange-300/20 pointer-events-none"></div>
        </div>

        {/* Step Right Button */}
        <button 
          onClick={() => handleStep(1)}
          className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm border-2 border-orange-200 text-orange-600 flex items-center justify-center hover:bg-orange-50 active:scale-90 transition-all shadow-md z-10"
          title="Next Age Group"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 stroke-[3px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
      
      <div className="mt-8 group cursor-pointer relative" onClick={() => handleStep(1)}>
        <div className="absolute inset-0 bg-orange-400 rounded-full blur-md opacity-0 group-hover:opacity-40 transition-opacity"></div>
        <div className="relative bg-orange-600/90 backdrop-blur-sm px-10 py-3 rounded-full shadow-2xl border-2 border-orange-400 transform transition-all hover:scale-105 active:scale-95">
          <span className="text-white font-black text-base tracking-widest uppercase flex items-center gap-3">
            <span className="opacity-60 text-xs">РЕЖИМ:</span>
            <span>{currentLabel} лет</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default AgeWheel;
