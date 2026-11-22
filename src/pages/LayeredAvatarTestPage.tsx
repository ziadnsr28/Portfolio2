/**
 * LayeredAvatarTestPage.tsx
 *
 * DEV-ONLY isolated test page for Avatar Engine 2.0 (Step 02 Refinement).
 * Side-by-side comparison with original idle.webp.
 * Live 8-directional pointer tracking feedback and full animation toggles.
 */

import React, { useState } from 'react';
import { LayeredAvatar } from '../components/avatar/LayeredAvatar';

const LayeredAvatarTestPage: React.FC = () => {
  const [enableBreathing, setEnableBreathing] = useState(true);
  const [enableHeadMovement, setEnableHeadMovement] = useState(true);
  const [enableBlinking, setEnableBlinking] = useState(true);
  const [mouthMorph, setMouthMorph] = useState<'neutral' | 'happy'>('neutral');
  const [showOriginal, setShowOriginal] = useState(true);
  const [avatarSize, setAvatarSize] = useState(400);

  // Live interaction tracking monitor
  const [trackingState, setTrackingState] = useState<{
    x: number;
    y: number;
    active: boolean;
    direction: string;
  }>({
    x: 0,
    y: 0,
    active: false,
    direction: 'center (neutral)',
  });

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#04060C',
        color: '#E8EEF9',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        padding: '24px',
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1
          style={{
            fontSize: '24px',
            fontWeight: 700,
            color: '#2E7CFF',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          🎭 Avatar Engine 2.0 — Rigging & Tracking Test Bench
        </h1>
        <p style={{ color: '#8592A8', fontSize: '14px', marginTop: '4px' }}>
          Step 02 Refinement: Visual Integrity (Zero Seams) & Natural 8-Directional Tracking
        </p>
      </div>

      <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {/* Controls Panel */}
        <div
          style={{
            background: '#0B1220',
            border: '1px solid #1A263D',
            borderRadius: '12px',
            padding: '20px',
            width: '320px',
            flexShrink: 0,
          }}
        >
          <h2
            style={{
              fontSize: '15px',
              fontWeight: 600,
              marginBottom: '16px',
              color: '#7FB0FF',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Animation Controls
          </h2>

          <ToggleControl
            label="Breathing (Sinusoidal Y-Scale)"
            checked={enableBreathing}
            onChange={setEnableBreathing}
          />
          <ToggleControl
            label="Head & Gaze Tracking (quickTo)"
            checked={enableHeadMovement}
            onChange={setEnableHeadMovement}
          />
          <ToggleControl
            label="Blinking (Random + Double)"
            checked={enableBlinking}
            onChange={setEnableBlinking}
          />
          <ToggleControl
            label="Compare Against idle.webp"
            checked={showOriginal}
            onChange={setShowOriginal}
          />

          {/* Mouth Morph Selector */}
          <div style={{ marginTop: '16px', marginBottom: '16px' }}>
            <label
              style={{
                fontSize: '13px',
                color: '#8592A8',
                display: 'block',
                marginBottom: '6px',
              }}
            >
              Mouth Morph Expression
            </label>
            <select
              value={mouthMorph}
              onChange={(e) => setMouthMorph(e.target.value as 'neutral' | 'happy')}
              style={{
                background: '#131C2E',
                color: '#E8EEF9',
                border: '1px solid #233452',
                borderRadius: '6px',
                padding: '8px 12px',
                fontSize: '13px',
                width: '100%',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="neutral">Neutral (idle mouth)</option>
              <option value="happy">Happy 😊 (smile morph)</option>
            </select>
          </div>

          {/* Size Slider */}
          <div style={{ marginTop: '16px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '13px', color: '#8592A8' }}>Avatar Size</span>
              <span style={{ fontSize: '13px', color: '#7FB0FF', fontFamily: 'monospace' }}>
                {avatarSize}px
              </span>
            </div>
            <input
              type="range"
              min={200}
              max={560}
              step={10}
              value={avatarSize}
              onChange={(e) => setAvatarSize(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#2E7CFF' }}
            />
          </div>

          {/* Live Pointer Tracking Monitor */}
          <div
            style={{
              background: '#070C16',
              border: '1px solid #152033',
              borderRadius: '8px',
              padding: '12px',
              marginTop: '16px',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                color: '#8592A8',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '8px',
                fontWeight: 600,
              }}
            >
              Live Tracking Direction
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '8px',
              }}
            >
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: trackingState.active ? '#10B981' : '#6B7280',
                  boxShadow: trackingState.active ? '0 0 8px #10B981' : 'none',
                }}
              />
              <span
                style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: trackingState.active ? '#7FB0FF' : '#8592A8',
                  textTransform: 'capitalize',
                }}
              >
                {trackingState.direction}
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '6px',
                fontSize: '11px',
                fontFamily: 'monospace',
                color: '#8592A8',
              }}
            >
              <div>Norm X: {(trackingState.x * 100).toFixed(0)}%</div>
              <div>Norm Y: {(trackingState.y * 100).toFixed(0)}%</div>
            </div>
          </div>
        </div>

        {/* Viewport & Character Comparison */}
        <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          {/* Layered Avatar */}
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginBottom: '10px',
              }}
            >
              <span style={{ fontSize: '14px', fontWeight: 600, color: '#2E7CFF' }}>
                🧩 LayeredAvatar (Clean Rig)
              </span>
              <span
                style={{
                  fontSize: '10px',
                  background: '#1E2A40',
                  color: '#7FB0FF',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontWeight: 600,
                }}
              >
                Zero Seams
              </span>
            </div>
            <div
              style={{
                background: '#0B1220',
                border: '2px solid #1E2A40',
                borderRadius: '16px',
                padding: '16px',
                display: 'inline-block',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
              }}
            >
              <LayeredAvatar
                size={avatarSize}
                enableBreathing={enableBreathing}
                enableHeadMovement={enableHeadMovement}
                enableBlinking={enableBlinking}
                mouthMorph={mouthMorph}
                onTrackingChange={setTrackingState}
              />
            </div>
          </div>

          {/* Original Avatar */}
          {showOriginal && (
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  marginBottom: '10px',
                }}
              >
                <span style={{ fontSize: '14px', fontWeight: 600, color: '#8592A8' }}>
                  📷 Reference Asset (idle.webp)
                </span>
                <span
                  style={{
                    fontSize: '10px',
                    background: '#141E30',
                    color: '#8592A8',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontWeight: 600,
                  }}
                >
                  Static
                </span>
              </div>
              <div
                style={{
                  background: '#0B1220',
                  border: '2px solid #1E2A40',
                  borderRadius: '16px',
                  padding: '16px',
                  display: 'inline-block',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                }}
              >
                <img
                  src="/avatar/idle.webp"
                  alt="Original reference character"
                  style={{
                    width: `${avatarSize}px`,
                    aspectRatio: '921 / 1152',
                    objectFit: 'contain',
                    objectPosition: 'bottom center',
                    display: 'block',
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Layer Architecture Table */}
      <div
        style={{
          marginTop: '36px',
          background: '#0B1220',
          border: '1px solid #1A263D',
          borderRadius: '12px',
          padding: '20px',
          maxWidth: '860px',
        }}
      >
        <h2
          style={{
            fontSize: '15px',
            fontWeight: 600,
            marginBottom: '12px',
            color: '#7FB0FF',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          Character Rig Layer Architecture (Seam-Free)
        </h2>
        <table
          style={{
            width: '100%',
            fontSize: '13px',
            borderCollapse: 'collapse',
          }}
        >
          <thead>
            <tr style={{ color: '#8592A8', textAlign: 'left', borderBottom: '1px solid #1A263D' }}>
              <th style={{ padding: '8px 12px' }}>Z-Index</th>
              <th style={{ padding: '8px 12px' }}>Layer Name</th>
              <th style={{ padding: '8px 12px' }}>Asset Path</th>
              <th style={{ padding: '8px 12px' }}>Active Mechanics</th>
            </tr>
          </thead>
          <tbody>
            {[
              {
                z: 10,
                name: 'Torso & Body',
                file: 'torso.webp',
                desc: 'Full body, full shoulders & arms, plus dark collar underlay (Breathing Y-scale + drag)',
              },
              {
                z: 20,
                name: 'Head Base Group',
                file: 'head-base.webp',
                desc: 'Hair, forehead, eyes, ears, jaw & beard. Pivots at (460px, 520px). Zero torso slicing.',
              },
              {
                z: 30,
                name: 'Eyelids Overlay',
                file: 'eyelids.webp',
                desc: 'Natural blinks (140ms duration, random 2.5-5.2s interval with double-blink reflex)',
              },
              {
                z: 35,
                name: 'Mouth Morph',
                file: 'mouth-happy.webp',
                desc: 'Smooth 200ms opacity crossfade between neutral mouth and happy smile',
              },
            ].map((layer) => (
              <tr key={layer.z} style={{ borderBottom: '1px solid #121C2B' }}>
                <td style={{ padding: '8px 12px', color: '#2E7CFF', fontWeight: 600 }}>{layer.z}</td>
                <td style={{ padding: '8px 12px', color: '#E8EEF9' }}>{layer.name}</td>
                <td
                  style={{
                    padding: '8px 12px',
                    fontFamily: 'monospace',
                    color: '#7FB0FF',
                    fontSize: '12px',
                  }}
                >
                  {layer.file}
                </td>
                <td style={{ padding: '8px 12px', color: '#8592A8' }}>{layer.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── Reusable Toggle Component ──────────────────────────────────
function ToggleControl({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 0',
        borderBottom: '1px solid #141E30',
        fontSize: '13px',
        cursor: 'pointer',
        userSelect: 'none',
      }}
    >
      <span style={{ color: checked ? '#E8EEF9' : '#8592A8' }}>{label}</span>
      <div
        onClick={() => onChange(!checked)}
        style={{
          width: '38px',
          height: '22px',
          borderRadius: '11px',
          background: checked ? '#2E7CFF' : '#1E2A40',
          position: 'relative',
          transition: 'background 200ms ease',
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: '16px',
            height: '16px',
            borderRadius: '50%',
            background: '#FFFFFF',
            position: 'absolute',
            top: '3px',
            left: checked ? '19px' : '3px',
            transition: 'left 200ms ease',
            boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
          }}
        />
      </div>
    </label>
  );
}

export default LayeredAvatarTestPage;
