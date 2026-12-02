import React from 'react';
import { DiagramSpec } from '../types/math';

interface MathDiagramProps {
  diagram: DiagramSpec;
  compact?: boolean;
}

export const MathDiagram: React.FC<MathDiagramProps> = ({ diagram, compact = false }) => {
  const containerClass = compact
    ? 'w-full max-w-[260px] mx-auto bg-slate-50/80 border border-slate-200 rounded-lg p-2'
    : 'w-full max-w-[340px] mx-auto bg-slate-50/80 border border-slate-200 rounded-xl p-3';

  const { width, height } = diagram;
  return (
    <div className={containerClass}>
      <svg viewBox="0 0 320 190" className="w-full h-auto" role="img" aria-label="長方形と道幅の図">
        <rect x="45" y="30" width="230" height="130" fill="#ecfdf5" stroke="#1e293b" strokeWidth="2" />
        <rect x="180" y="30" width="28" height="130" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
        <rect x="45" y="108" width="230" height="28" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
        <rect x="181" y="108" width="26" height="28" fill="#e2e8f0" />
        <rect x="45" y="30" width="230" height="130" fill="none" stroke="#1e293b" strokeWidth="2" />

        <text x="150" y="21" className="fill-slate-800 text-[12px] font-sans tabular-nums font-semibold">
          {width} m
        </text>
        <text x="10" y="98" className="fill-slate-800 text-[12px] font-sans tabular-nums font-semibold">
          {height} m
        </text>
        <text x="187" y="75" className="fill-blue-700 text-[12px] font-serif italic font-bold">
          x
        </text>
        <text x="115" y="126" className="fill-blue-700 text-[12px] font-serif italic font-bold">
          x
        </text>
      </svg>
    </div>
  );
};
