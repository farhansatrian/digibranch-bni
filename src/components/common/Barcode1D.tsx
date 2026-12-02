import React from 'react';

interface Barcode1DProps {
  value: string;
  height?: number;
  className?: string;
}

/**
 * Deterministic SVG 1D barcode visual derived from the reference code string
 */
export const Barcode1D: React.FC<Barcode1DProps> = ({ value, height = 48, className = '' }) => {
  const bits: number[] = [1, 0, 1, 1, 0];
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    for (let b = 6; b >= 0; b--) {
      bits.push((code >> b) & 1);
    }
    bits.push(0);
  }
  bits.push(1, 1, 0, 1, 0, 1);

  const barWidth = 2.4;
  const totalWidth = bits.length * barWidth;

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <svg
        viewBox={`0 0 ${totalWidth} ${height}`}
        className="w-full max-w-[260px]"
        style={{ height }}
        aria-label={`Barcode ${value}`}
        role="img"
      >
        {bits.map((bit, idx) =>
          bit === 1 ? (
            <rect
              key={idx}
              x={idx * barWidth}
              y={0}
              width={barWidth * 0.92}
              height={height}
              fill="#0F172A"
            />
          ) : null
        )}
      </svg>
      <span className="mt-1 font-mono text-[11px] font-semibold tracking-[0.25em] text-slate-500">
        *{value}*
      </span>
    </div>
  );
};
