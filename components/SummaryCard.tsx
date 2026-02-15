
import React from 'react';
import { SummaryPoint } from '../types';

interface SummaryCardProps {
  point: SummaryPoint;
  index: number;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ point, index }) => {
  // Define a set of warm, colorful styles
  const styles = [
    { bg: 'bg-orange-50', border: 'border-orange-400', text: 'text-orange-700', icon: '💡' },
    { bg: 'bg-amber-50', border: 'border-amber-400', text: 'text-amber-700', icon: '✨' },
    { bg: 'bg-yellow-50', border: 'border-yellow-400', text: 'text-yellow-700', icon: '📝' },
  ];

  const style = styles[index % styles.length];

  return (
    <div className={`${style.bg} border-t-[6px] ${style.border} p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 flex flex-col gap-3`}>
      <div className="flex items-center justify-between">
        <h4 className={`${style.text} font-black text-xl leading-tight uppercase tracking-tight`}>
          {point.title}
        </h4>
        <span className="text-3xl">{style.icon}</span>
      </div>
      <p className="text-slate-800 text-base md:text-lg font-bold leading-relaxed">
        {point.description}
      </p>
    </div>
  );
};

export default SummaryCard;
