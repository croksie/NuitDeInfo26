import type { EraId } from '../types.ts';

interface AtmosphereOverlayProps {
  mode: 'hall' | EraId;
}

const PARTICLES = [
  { left: '12%', top: '24%', size: 8, dur: '7s', delay: '0s' },
  { left: '24%', top: '62%', size: 12, dur: '9s', delay: '1.2s' },
  { left: '38%', top: '36%', size: 7, dur: '6.5s', delay: '2.1s' },
  { left: '52%', top: '22%', size: 10, dur: '8.5s', delay: '0.6s' },
  { left: '66%', top: '54%', size: 14, dur: '10s', delay: '1.8s' },
  { left: '78%', top: '30%', size: 9, dur: '7.5s', delay: '2.9s' },
  { left: '86%', top: '68%', size: 11, dur: '8s', delay: '0.9s' },
  { left: '44%', top: '74%', size: 8, dur: '9.2s', delay: '3.1s' }
];

export function AtmosphereOverlay({ mode }: AtmosphereOverlayProps) {
  return (
    <div className="atmo-layer" aria-hidden="true">
      {(mode === 'hall' || mode === 'solarpunk') && <div className="atmo-ray" />}
      {mode === 'ai' && <div className="atmo-sweep" />}

      {PARTICLES.map((p, idx) => {
        if (mode === 'web2') {
          return (
            <span
              key={idx}
              className="atmo-particle atmo-particle--bubble"
              style={
                {
                  left: p.left,
                  width: `${p.size * 2.1}px`,
                  height: `${p.size * 2.1}px`,
                  '--dur': p.dur,
                  '--delay': p.delay
                } as React.CSSProperties
              }
            />
          );
        }

        if (mode === 'memes') {
          return (
            <span
              key={idx}
              className="atmo-particle atmo-particle--spark"
              style={
                {
                  left: p.left,
                  top: p.top,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  '--dur': p.dur,
                  '--delay': p.delay
                } as React.CSSProperties
              }
            />
          );
        }

        return (
          <span
            key={idx}
            className="atmo-particle atmo-particle--mote"
            style={
              {
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                '--dur': p.dur,
                '--delay': p.delay
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

