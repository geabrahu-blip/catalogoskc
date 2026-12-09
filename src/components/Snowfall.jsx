import React from 'react';

const SNOWFLAKES = [
  // Layer 1: Soft background flakes (smaller, slower, lower opacity)
  { id: 1, left: '6%', size: 9, duration: 15, delay: -2, sway: 16, opacity: 0.6, color: '#FFFFFF', type: 'flake' },
  { id: 2, left: '17%', size: 8, duration: 17, delay: -9, sway: -14, opacity: 0.55, color: '#F4A7C3', type: 'flake' },
  { id: 3, left: '29%', size: 10, duration: 16, delay: -5, sway: 18, opacity: 0.6, color: '#FFFFFF', type: 'flake' },
  { id: 4, left: '43%', size: 8, duration: 18, delay: -12, sway: -15, opacity: 0.55, color: '#E8BE5A', type: 'sparkle' },
  { id: 5, left: '56%', size: 9, duration: 15, delay: -7, sway: 14, opacity: 0.6, color: '#FFFFFF', type: 'flake' },
  { id: 6, left: '68%', size: 8, duration: 17, delay: -3, sway: -16, opacity: 0.55, color: '#F4A7C3', type: 'flake' },
  { id: 7, left: '81%', size: 10, duration: 16, delay: -11, sway: 15, opacity: 0.6, color: '#FFFFFF', type: 'flake' },
  { id: 8, left: '93%', size: 8, duration: 18, delay: -6, sway: -12, opacity: 0.55, color: '#E8BE5A', type: 'sparkle' },

  // Layer 2: Crisp foreground flakes & golden sparkles (medium, smoother drift)
  { id: 9, left: '11%', size: 14, duration: 11, delay: -1, sway: 24, opacity: 0.85, color: '#FFFFFF', type: 'flake' },
  { id: 10, left: '24%', size: 12, duration: 13, delay: -8, sway: -20, opacity: 0.8, color: '#E8BE5A', type: 'sparkle' },
  { id: 11, left: '37%', size: 13, duration: 12, delay: -4, sway: 22, opacity: 0.82, color: '#F4A7C3', type: 'flake' },
  { id: 12, left: '51%', size: 15, duration: 10.5, delay: -6.5, sway: -24, opacity: 0.88, color: '#FFFFFF', type: 'flake' },
  { id: 13, left: '63%', size: 12, duration: 12.5, delay: -10, sway: 20, opacity: 0.78, color: '#F4A7C3', type: 'flake' },
  { id: 14, left: '75%', size: 14, duration: 11.5, delay: -2.5, sway: -22, opacity: 0.85, color: '#FFFFFF', type: 'flake' },
  { id: 15, left: '87%', size: 13, duration: 13, delay: -7.5, sway: 18, opacity: 0.82, color: '#E8BE5A', type: 'sparkle' },
  { id: 16, left: '96%', size: 12, duration: 12, delay: -4.5, sway: -18, opacity: 0.8, color: '#FFFFFF', type: 'flake' },
];

export default function Snowfall() {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
      aria-hidden="true"
    >
      {SNOWFLAKES.map((item) => (
        <span
          key={item.id}
          className="vs-snowflake"
          style={{
            '--snow-left': item.left,
            '--snow-size': `${item.size}px`,
            '--snow-duration': `${item.duration}s`,
            '--snow-delay': `${item.delay}s`,
            '--snow-sway': `${item.sway}px`,
            '--snow-opacity': item.opacity,
          }}
        >
          {item.type === 'sparkle' ? (
            <svg viewBox="0 0 24 24" fill={item.color} className="w-full h-full">
              <path d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke={item.color} strokeWidth="1.8" strokeLinecap="round" className="w-full h-full">
              <line x1="12" y1="2" x2="12" y2="22" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
              <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
              <circle cx="12" cy="12" r="2" fill={item.color} stroke="none" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
