/**
 * LayeredAvatarTestPage.tsx
 *
 * DEV-ONLY isolated test page for the LayeredAvatar component.
 * Side-by-side comparison: original idle.webp vs assembled layered avatar.
 * Controls for toggling individual animations.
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

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0a0e17',
        color: '#e8eef9',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '24px',
      }}
    >
      <h1
        style={{
          fontSize: '24px',
          fontWeight: 700,
          marginBottom: '8px',
          color: '#2E7CFF',
        }}
      >
        🎭 LayeredAvatar Test Bench
      </h1>
      <p style={{ color: '#8592a8', marginBottom: '24px', fontSize: '14px' }}>
        Avatar Engine 2.0 — Step 02: Layered Character Rig
      </p>

      <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
        {/* Controls Panel */}
        <div
          style={{
            background: '#0d1424',
            border: '1px solid #1e2a40',
            borderRadius: '12px',
            padding: '20px',
            minWidth: '260px',
            maxWidth: '320px',
          }}
        >
          <h2
            style={{
              fontSize: '16px',
              fontWeight: 600,
              marginBottom: '16px',
              color: '#7FB0FF',
            }}
          >
            Animation Controls
          </h2>

          <ToggleControl
            label="Breathing (GSAP yoyo)"
            checked={enableBreathing}
            onChange={setEnableBreathing}
          />
          <ToggleControl
            label="Head & Gaze Parallax"
            checked={enableHeadMovement}
            onChange={setEnableHeadMovement}
          />
          <ToggleControl
            label="Blinking (Random 2.5-5s)"
            checked={enableBlinking}
            onChange={setEnableBlinking}
          />
          <ToggleControl
            label="Show Original"
            checked={showOriginal}
            onChange={setShowOriginal}
          />

          <div style={{ marginTop: '16px', marginBottom: '12px' }}>
            <label
              style={{
                fontSize: '13px',
                color: '#8592a8',
                display: 'block',
                marginBottom: '6px',
              }}
            >
              Mouth Morph
            </label>
            <select
              value={mouthMorph}
              onChange={(e) =>
                setMouthMorph(e.target.value as 'neutral' | 'happy')
              }
              style={{
                background: '#1a2235',
                color: '#e8eef9',
                border: '1px solid #2a3a55',
                borderRadius: '6px',
                padding: '6px 10px',
                fontSize: '13px',
                width: '100%',
              }}
            >
              <option value="neutral">Neutral</option>
              <option value="happy">Happy 😊</option>
            </select>
          </div>

          <div style={{ marginTop: '16px' }}>
            <label
              style={{
                fontSize: '13px',
                color: '#8592a8',
                display: 'block',
                marginBottom: '6px',
              }}
            >
              Size: {avatarSize}px
            </label>
            <input
              type="range"
              min={150}
              max={600}
              value={avatarSize}
              onChange={(e) => setAvatarSize(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#2E7CFF' }}
            />
          </div>
        </div>

        {/* Avatar Comparison */}
        <div
          style={{
            display: 'flex',
            gap: '32px',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
          }}
        >
          {/* Layered Avatar */}
          <div style={{ textAlign: 'center' }}>
            <h3
              style={{
                fontSize: '14px',
                color: '#2E7CFF',
                marginBottom: '12px',
                fontWeight: 600,
              }}
            >
              🧩 Layered Avatar (Engine 2.0)
            </h3>
            <div
              style={{
                background: '#060a14',
                border: '2px solid #1e2a40',
                borderRadius: '12px',
                padding: '12px',
                display: 'inline-block',
              }}
            >
              <LayeredAvatar
                size={avatarSize}
                enableBreathing={enableBreathing}
                enableHeadMovement={enableHeadMovement}
                enableBlinking={enableBlinking}
                mouthMorph={mouthMorph}
              />
            </div>
          </div>

          {/* Original Avatar */}
          {showOriginal && (
            <div style={{ textAlign: 'center' }}>
              <h3
                style={{
                  fontSize: '14px',
                  color: '#8592a8',
                  marginBottom: '12px',
                  fontWeight: 600,
                }}
              >
                📷 Original (idle.webp)
              </h3>
              <div
                style={{
                  background: '#060a14',
                  border: '2px solid #1e2a40',
                  borderRadius: '12px',
                  padding: '12px',
                  display: 'inline-block',
                }}
              >
                <img
                  src="/avatar/idle.webp"
                  alt="Original idle avatar"
                  style={{
                    width: `${avatarSize}px`,
                    aspectRatio: '921 / 1152',
                    objectFit: 'contain',
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Layer Info */}
      <div
        style={{
          marginTop: '32px',
          background: '#0d1424',
          border: '1px solid #1e2a40',
          borderRadius: '12px',
          padding: '20px',
          maxWidth: '800px',
        }}
      >
        <h2
          style={{
            fontSize: '16px',
            fontWeight: 600,
            marginBottom: '12px',
            color: '#7FB0FF',
          }}
        >
          Layer Stack
        </h2>
        <table
          style={{
            width: '100%',
            fontSize: '13px',
            borderCollapse: 'collapse',
          }}
        >
          <thead>
            <tr style={{ color: '#8592a8', textAlign: 'left' }}>
              <th style={{ padding: '6px 12px', borderBottom: '1px solid #1e2a40' }}>Z</th>
              <th style={{ padding: '6px 12px', borderBottom: '1px solid #1e2a40' }}>Layer</th>
              <th style={{ padding: '6px 12px', borderBottom: '1px solid #1e2a40' }}>File</th>
              <th style={{ padding: '6px 12px', borderBottom: '1px solid #1e2a40' }}>Animation</th>
            </tr>
          </thead>
          <tbody>
            {[
              { z: 10, name: 'Torso & Shoulders', file: 'torso.webp', anim: 'Breathing (sinusoidal Y-scale 3.2s)' },
              { z: 20, name: 'Head Base & Features', file: 'head-base.webp', anim: 'Head & Gaze Parallax (cursor follow)' },
              { z: 30, name: 'Eyelids', file: 'eyelids.webp', anim: 'Blink overlay (random 2.5-5s, 140ms)' },
              { z: 35, name: 'Mouth Happy', file: 'mouth-happy.webp', anim: 'Smile morph overlay (opacity 200ms)' },
            ].map((layer) => (
              <tr key={layer.z}>
                <td style={{ padding: '6px 12px', borderBottom: '1px solid #111a2a', color: '#2E7CFF' }}>
                  {layer.z}
                </td>
                <td style={{ padding: '6px 12px', borderBottom: '1px solid #111a2a' }}>{layer.name}</td>
                <td
                  style={{
                    padding: '6px 12px',
                    borderBottom: '1px solid #111a2a',
                    fontFamily: 'monospace',
                    color: '#7FB0FF',
                  }}
                >
                  {layer.file}
                </td>
                <td style={{ padding: '6px 12px', borderBottom: '1px solid #111a2a', color: '#8592a8' }}>
                  {layer.anim}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── Toggle Control Component ─────────────────────────────────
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
        padding: '8px 0',
        borderBottom: '1px solid #111a2a',
        fontSize: '13px',
        cursor: 'pointer',
      }}
    >
      <span>{label}</span>
      <div
        onClick={() => onChange(!checked)}
        style={{
          width: '36px',
          height: '20px',
          borderRadius: '10px',
          background: checked ? '#2E7CFF' : '#2a3a55',
          position: 'relative',
          transition: 'background 200ms',
          cursor: 'pointer',
        }}
      >
        <div
          style={{
            width: '16px',
            height: '16px',
            borderRadius: '50%',
            background: '#fff',
            position: 'absolute',
            top: '2px',
            left: checked ? '18px' : '2px',
            transition: 'left 200ms',
          }}
        />
      </div>
    </label>
  );
}

export default LayeredAvatarTestPage;
