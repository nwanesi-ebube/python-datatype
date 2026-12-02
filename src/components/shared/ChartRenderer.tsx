import React from 'react';
import { BarChart3 } from 'lucide-react';

export interface ChartSpec {
  type: 'line' | 'bar' | 'histogram' | 'scatter' | 'box';
  x: Array<string | number>;
  y: number[];
  title?: string;
  xlabel?: string;
  ylabel?: string;
}

interface ChartRendererProps {
  spec: ChartSpec;
}

export const ChartRenderer: React.FC<ChartRendererProps> = ({ spec }) => {
  const width = 360;
  const height = 180;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 28;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const yVals = spec.y.length > 0 ? spec.y.map(Number) : [0];
  const minY = Math.min(0, ...yVals);
  const maxY = Math.max(1, ...yVals);
  const spanY = maxY - minY || 1;

  const toY = (v: number) => padT + innerH - ((v - minY) / spanY) * innerH;
  const toX = (i: number, count: number) =>
    count <= 1 ? padL + innerW / 2 : padL + (i / (count - 1)) * innerW;

  const renderContent = () => {
    if (spec.type === 'bar' || spec.type === 'histogram') {
      const bins = spec.type === 'histogram' ? yVals : yVals;
      const barW = Math.max(8, innerW / Math.max(1, bins.length) - 6);
      return bins.map((v, i) => {
        const x = padL + (i / Math.max(1, bins.length)) * innerW + 3;
        const y = toY(v);
        const h = Math.max(2, padT + innerH - y);
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={h}
              rx={3}
              fill="var(--accent-primary)"
              opacity={0.88}
            />
            {spec.x[i] !== undefined && (
              <text
                x={x + barW / 2}
                y={height - 8}
                textAnchor="middle"
                fontSize={9}
                fill="var(--text-muted)"
              >
                {String(spec.x[i]).slice(0, 6)}
              </text>
            )}
          </g>
        );
      });
    }

    if (spec.type === 'scatter') {
      return yVals.map((v, i) => (
        <circle
          key={i}
          cx={toX(i, yVals.length)}
          cy={toY(v)}
          r={4.5}
          fill="var(--accent-primary)"
        />
      ));
    }

    if (spec.type === 'box') {
      const sorted = [...yVals].sort((a, b) => a - b);
      const q1 = sorted[Math.floor(sorted.length * 0.25)] ?? sorted[0];
      const med = sorted[Math.floor(sorted.length * 0.5)] ?? sorted[0];
      const q3 = sorted[Math.floor(sorted.length * 0.75)] ?? sorted[sorted.length - 1];
      const cx = padL + innerW / 2;
      return (
        <g>
          <line x1={cx} y1={toY(sorted[sorted.length - 1])} x2={cx} y2={toY(sorted[0])} stroke="var(--text-secondary)" strokeWidth={2} />
          <rect
            x={cx - 28}
            y={toY(q3)}
            width={56}
            height={Math.max(4, toY(q1) - toY(q3))}
            fill="var(--accent-soft)"
            stroke="var(--accent-primary)"
            strokeWidth={2}
          />
          <line x1={cx - 28} y1={toY(med)} x2={cx + 28} y2={toY(med)} stroke="var(--semantic-warning)" strokeWidth={2.5} />
        </g>
      );
    }

    // Default: line plot
    const pts = yVals.map((v, i) => `${toX(i, yVals.length)},${toY(v)}`).join(' ');
    return (
      <g>
        <polyline fill="none" stroke="var(--accent-primary)" strokeWidth={2.5} points={pts} />
        {yVals.map((v, i) => (
          <circle key={i} cx={toX(i, yVals.length)} cy={toY(v)} r={3.5} fill="var(--accent-primary)" />
        ))}
      </g>
    );
  };

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5 space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
          <BarChart3 className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
          <span>{spec.title || `Matplotlib (${spec.type})`}</span>
        </span>
        {spec.ylabel && <span className="text-[10px] text-[var(--text-muted)]">{spec.ylabel}</span>}
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-40 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
        role="img"
        aria-label={spec.title || `${spec.type} chart`}
      >
        <line x1={padL} y1={padT} x2={padL} y2={padT + innerH} stroke="var(--border-hairline)" />
        <line x1={padL} y1={padT + innerH} x2={width - padR} y2={padT + innerH} stroke="var(--border-hairline)" />
        <text x={4} y={padT + 8} fontSize={9} fill="var(--text-muted)">{Math.round(maxY)}</text>
        <text x={4} y={padT + innerH} fontSize={9} fill="var(--text-muted)">{Math.round(minY)}</text>
        {renderContent()}
      </svg>
    </div>
  );
};
