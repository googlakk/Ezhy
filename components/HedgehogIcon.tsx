
import React from 'react';

export const HedgehogIcon: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`flex items-center justify-center select-none ${className}`}>
    🦔
  </div>
);
