import type { CSSProperties } from 'react';

const FLAKES = [
  { left: '4%', size: 4, duration: 13, delay: -2, drift: '22px', opacity: 0.45, gold: false },
  { left: '11%', size: 3, duration: 17, delay: -9, drift: '-18px', opacity: 0.35, gold: true },
  { left: '18%', size: 5, duration: 14, delay: -5, drift: '28px', opacity: 0.5, gold: false },
  { left: '26%', size: 3, duration: 19, delay: -12, drift: '-22px', opacity: 0.35, gold: false },
  { left: '34%', size: 4, duration: 15, delay: -3, drift: '16px', opacity: 0.45, gold: true },
  { left: '42%', size: 3, duration: 18, delay: -14, drift: '-15px', opacity: 0.3, gold: false },
  { left: '51%', size: 5, duration: 12, delay: -7, drift: '24px', opacity: 0.5, gold: false },
  { left: '59%', size: 3, duration: 16, delay: -1, drift: '-20px', opacity: 0.4, gold: true },
  { left: '67%', size: 4, duration: 14, delay: -10, drift: '20px', opacity: 0.45, gold: false },
  { left: '75%', size: 3, duration: 20, delay: -6, drift: '-24px', opacity: 0.35, gold: false },
  { left: '83%', size: 5, duration: 13, delay: -11, drift: '18px', opacity: 0.5, gold: true },
  { left: '91%', size: 4, duration: 17, delay: -4, drift: '-16px', opacity: 0.4, gold: false },
  { left: '96%', size: 3, duration: 15, delay: -8, drift: '-22px', opacity: 0.35, gold: false },
  { left: '47%', size: 4, duration: 21, delay: -16, drift: '14px', opacity: 0.35, gold: true },
] as const;

export function FestiveSnow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden select-none"
    >
      {/* Subtle festive warm top garland hairline */}
      <div
        className="absolute inset-x-0 top-0 h-[2px] opacity-65"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(251,191,36,0.5) 25%, rgba(255,255,255,0.75) 50%, rgba(251,191,36,0.5) 75%, transparent 100%)',
        }}
      />

      {FLAKES.map((flake, index) => {
        const style = {
          left: flake.left,
          width: `${flake.size}px`,
          height: `${flake.size}px`,
          backgroundColor: flake.gold ? '#fde68a' : '#f8fafc',
          animationDuration: `${flake.duration}s`,
          animationDelay: `${flake.delay}s`,
          '--snow-drift': flake.drift,
          '--snow-opacity': flake.opacity,
        } as CSSProperties;

        return <span key={index} className="snowflake" style={style} />;
      })}
    </div>
  );
}
