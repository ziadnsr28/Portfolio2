/**
 * LayeredAvatarTestPage.tsx
 *
 * DEV-ONLY isolated test bench for Avatar Engine 2.0 (Steps 02–03).
 */

import React, { useCallback, useRef, useState } from 'react';
import {
  LayeredAvatar,
  AvatarTrackingState,
  LayeredAvatarHandle,
} from '../components/avatar/LayeredAvatar';
import { notifyAvatarContext } from '../lib/avatarContextBus';
import {
  AvatarBehaviorSnapshot,
  AvatarContextId,
  AvatarExpression,
  BEHAVIOR_PRIORITY,
} from '../types/avatarEngine';

const DIRECTIONS = [
  { id: 'top-left', label: '↖ Top-Left', x: -1, y: -1 },
  { id: 'top', label: '⬆ Up', x: 0, y: -1 },
  { id: 'top-right', label: '↗ Top-Right', x: 1, y: -1 },
  { id: 'left', label: '⬅ Left', x: -1, y: 0 },
  { id: 'center', label: '⏺ Neutral', x: 0, y: 0 },
  { id: 'right', label: '➡ Right', x: 1, y: 0 },
  { id: 'bottom-left', label: '↙ Bottom-Left', x: -1, y: 1 },
  { id: 'bottom', label: '⬇ Down', x: 0, y: 1 },
  { id: 'bottom-right', label: '↘ Bottom-Right', x: 1, y: 1 },
];

const CONTEXT_OPTIONS: { id: AvatarContextId; label: string }[] = [
  { id: 'hero', label: 'Hero' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
  { id: 'cv', label: 'CV' },
  { id: 'experience', label: 'Experience' },
];

const EMPTY_TRACKING: AvatarTrackingState = {
  pointerX: 0,
  pointerY: 0,
  active: false,
  direction: 'center (neutral)',
  applied: {
    headRotateY: 0,
    headRotateX: 0,
    headRotateZ: 0,
    headX: 0,
    headY: 0,
    pupilX: 0,
    pupilY: 0,
  },
};

const EMPTY_BEHAVIOR: AvatarBehaviorSnapshot = {
  state: 'idle',
  expression: 'idle',
  activeAnimation: 'idle',
  priority: BEHAVIOR_PRIORITY.idle,
  trackingEnabled: true,
  trackingActive: false,
  temporaryBehavior: false,
  idleEnabled: true,
  blinkingEnabled: true,
  breathingEnabled: true,
  headTrackingEnabled: true,
  eyeTrackingEnabled: true,
  reducedMotion: false,
  gazeBiasX: 0,
  gazeBiasY: 0,
};

const LayeredAvatarTestPage: React.FC = () => {
  const avatarRef = useRef<LayeredAvatarHandle>(null);
  const latestTrackingRef = useRef<AvatarTrackingState>(EMPTY_TRACKING);
  const trackingRafRef = useRef<number | null>(null);

  const [enableBreathing, setEnableBreathing] = useState(true);
  const [enableHeadMovement, setEnableHeadMovement] = useState(true);
  const [enableEyeTracking, setEnableEyeTracking] = useState(true);
  const [enableBlinking, setEnableBlinking] = useState(true);
  const [enableIdleBehaviors, setEnableIdleBehaviors] = useState(true);
  const [autoPlayGreeting] = useState(true);
  const [forceReducedMotion, setForceReducedMotion] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [avatarSize, setAvatarSize] = useState(400);
  const [lockHead, setLockHead] = useState(false);
  const [lockEyes, setLockEyes] = useState(false);
  const [zoomMode, setZoomMode] = useState<'full' | 'eyes'>('full');
  const [selectedDirection, setSelectedDirection] = useState<string | null>(null);
  const [selectedContext, setSelectedContext] = useState<AvatarContextId>('projects');
  const [mountId, setMountId] = useState(0);
  const [avatarMounted, setAvatarMounted] = useState(true);

  const [trackingState, setTrackingState] = useState<AvatarTrackingState>(EMPTY_TRACKING);
  const [behavior, setBehavior] = useState<AvatarBehaviorSnapshot>(EMPTY_BEHAVIOR);

  const forcedCoords = selectedDirection
    ? DIRECTIONS.find((d) => d.id === selectedDirection) || null
    : null;

  const handleTrackingChange = useCallback((state: AvatarTrackingState) => {
    latestTrackingRef.current = state;
    if (trackingRafRef.current !== null) return;
    trackingRafRef.current = requestAnimationFrame(() => {
      trackingRafRef.current = null;
      setTrackingState(latestTrackingRef.current);
    });
  }, []);

  const run = (fn: (api: LayeredAvatarHandle) => void) => {
    const api = avatarRef.current;
    if (!api) return;
    fn(api);
  };

  const triggerExpression = (expression: AvatarExpression) => {
    run((api) => api.triggerExpression(expression));
  };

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
          Avatar Engine 2.0 — Behavior System Test Bench
        </h1>
        <p style={{ color: '#8592A8', fontSize: '14px', marginTop: '4px' }}>
          Step 03: centralized behaviors, greeting, expressions, idle intelligence, and
          contextual reactions — on the existing Step 02 rig.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div
          style={{
            background: '#0B1220',
            border: '1px solid #1A263D',
            borderRadius: '12px',
            padding: '20px',
            width: '360px',
            flexShrink: 0,
            maxHeight: 'calc(100vh - 48px)',
            overflowY: 'auto',
          }}
        >
          <SectionTitle>Behavior Testing</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
            <ActionButton
              id="btn-play-greeting"
              label="Play Greeting"
              onClick={() => run((api) => api.playGreeting())}
            />
            <ActionButton
              id="btn-stop-reset"
              label="Stop / Reset"
              onClick={() => run((api) => api.stopAndReset())}
            />
            <ActionButton label="Trigger Happy" onClick={() => triggerExpression('happy')} />
            <ActionButton label="Trigger Wow" onClick={() => triggerExpression('wow')} />
            <ActionButton label="Trigger Wink" onClick={() => triggerExpression('wink')} />
            <ActionButton label="Trigger Sleepy" onClick={() => triggerExpression('sleepy')} />
            <ActionButton label="Trigger Shades" onClick={() => triggerExpression('shades')} />
            <ActionButton label="Trigger Laptop" onClick={() => triggerExpression('laptop')} />
            <ActionButton
              label="Return to Idle"
              onClick={() => run((api) => api.returnToIdle())}
            />
            <ActionButton
              label="Celebration"
              onClick={() => run((api) => api.playCelebration())}
            />
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ fontSize: '12px', color: '#8592A8', display: 'block', marginBottom: '6px' }}>
              Contextual Reaction
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select
                id="select-context"
                value={selectedContext}
                onChange={(e) => setSelectedContext(e.target.value as AvatarContextId)}
                style={selectStyle}
              >
                {CONTEXT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ActionButton
                id="btn-trigger-context"
                label="Trigger"
                onClick={() => {
                  notifyAvatarContext({ id: selectedContext, reason: 'test-bench' });
                }}
              />
            </div>
          </div>

          <SectionTitle>Idle Testing</SectionTitle>
          <ToggleControl
            label="Idle Behaviors"
            checked={enableIdleBehaviors}
            onChange={setEnableIdleBehaviors}
          />
          <ToggleControl
            label="Random Blinking"
            checked={enableBlinking}
            onChange={setEnableBlinking}
          />
          <ToggleControl
            label="Breathing"
            checked={enableBreathing}
            onChange={setEnableBreathing}
          />

          <SectionTitle>Tracking Testing</SectionTitle>
          <ToggleControl
            label="Head Tracking"
            checked={enableHeadMovement}
            onChange={setEnableHeadMovement}
          />
          <ToggleControl
            label="Eye Tracking"
            checked={enableEyeTracking}
            onChange={setEnableEyeTracking}
          />
          <ToggleControl
            label="Force Reduced Motion"
            checked={forceReducedMotion}
            onChange={setForceReducedMotion}
          />
          <ToggleControl
            label="Compare idle.webp"
            checked={showOriginal}
            onChange={setShowOriginal}
          />

          <div
            style={{
              marginTop: '14px',
              paddingTop: '12px',
              borderTop: '1px solid #141E30',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                color: '#EAB308',
                fontWeight: 600,
                textTransform: 'uppercase',
                marginBottom: '8px',
                letterSpacing: '0.05em',
              }}
            >
              Rig Isolation
            </div>
            <ToggleControl
              label="Lock Head (Pupils Only)"
              checked={lockHead}
              onChange={(v) => {
                setLockHead(v);
                if (v) setLockEyes(false);
              }}
            />
            <ToggleControl
              label="Lock Eyes (Head Only)"
              checked={lockEyes}
              onChange={(v) => {
                setLockEyes(v);
                if (v) setLockHead(false);
              }}
            />
            <ToggleControl
              label="Zoom Close-Up (Eyes)"
              checked={zoomMode === 'eyes'}
              onChange={(v) => setZoomMode(v ? 'eyes' : 'full')}
            />
          </div>

          <div style={{ margin: '14px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '13px', color: '#8592A8' }}>Avatar Size</span>
              <span style={{ fontSize: '13px', color: '#7FB0FF', fontFamily: 'monospace' }}>
                {avatarSize}px
              </span>
            </div>
            <input
              type="range"
              min={240}
              max={560}
              step={10}
              value={avatarSize}
              onChange={(e) => setAvatarSize(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#2E7CFF' }}
            />
          </div>

          <div
            style={{
              background: '#070C16',
              border: '1px solid #152033',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '16px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px',
              }}
            >
              <span
                style={{
                  fontSize: '11px',
                  color: '#8592A8',
                  textTransform: 'uppercase',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                }}
              >
                Pointer Directions
              </span>
              {selectedDirection && (
                <button
                  onClick={() => setSelectedDirection(null)}
                  style={{
                    background: '#1E2A40',
                    color: '#7FB0FF',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '2px 8px',
                    fontSize: '10px',
                    cursor: 'pointer',
                  }}
                >
                  Resume Pointer
                </button>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
              {DIRECTIONS.map((dir) => {
                const isSelected = selectedDirection === dir.id;
                return (
                  <button
                    key={dir.id}
                    id={`btn-dir-${dir.id}`}
                    onClick={() => setSelectedDirection(isSelected ? null : dir.id)}
                    style={{
                      background: isSelected ? '#2E7CFF' : '#111A2C',
                      color: isSelected ? '#FFFFFF' : '#8592A8',
                      border: isSelected ? '1px solid #60A5FA' : '1px solid #1C2942',
                      borderRadius: '6px',
                      padding: '8px 4px',
                      fontSize: '11px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {dir.label}
                  </button>
                );
              })}
            </div>
          </div>

          <SectionTitle>Lifecycle</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
            <ActionButton
              label={avatarMounted ? 'Unmount Avatar' : 'Mount Avatar'}
              onClick={() => setAvatarMounted((v) => !v)}
            />
            <ActionButton
              label="Remount"
              onClick={() => {
                setAvatarMounted(true);
                setMountId((n) => n + 1);
              }}
            />
          </div>

          <div
            id="behavior-debug"
            style={{
              background: '#070C16',
              border: '1px solid #1E293B',
              borderRadius: '8px',
              padding: '14px',
              marginBottom: '12px',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                color: '#F59E0B',
                textTransform: 'uppercase',
                fontWeight: 700,
                letterSpacing: '0.05em',
                marginBottom: '10px',
              }}
            >
              Behavior Controller
            </div>
            <DebugRow label="State" value={behavior.state} accent="#F59E0B" />
            <DebugRow label="Expression" value={behavior.expression} accent="#34D399" />
            <DebugRow label="Animation" value={behavior.activeAnimation} accent="#38BDF8" />
            <DebugRow label="Priority" value={String(behavior.priority)} />
            <DebugRow
              label="Temporary"
              value={behavior.temporaryBehavior ? 'yes' : 'no'}
              accent={behavior.temporaryBehavior ? '#F87171' : '#6B7280'}
            />
            <DebugRow
              label="Tracking allowed"
              value={behavior.trackingEnabled ? 'yes' : 'no'}
            />
            <DebugRow
              label="Tracking active"
              value={behavior.trackingActive ? 'yes' : 'no'}
              accent={behavior.trackingActive ? '#10B981' : '#6B7280'}
            />
            <DebugRow label="Reduced motion" value={behavior.reducedMotion ? 'yes' : 'no'} />
            <DebugRow label="Idle enabled" value={behavior.idleEnabled ? 'yes' : 'no'} />
          </div>

          <div
            style={{
              background: '#070C16',
              border: '1px solid #1E293B',
              borderRadius: '8px',
              padding: '14px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px',
              }}
            >
              <span
                style={{
                  fontSize: '11px',
                  color: '#7FB0FF',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                }}
              >
                Applied Transforms
              </span>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: trackingState.active ? '#10B981' : '#6B7280',
                }}
              >
                {trackingState.direction}
              </span>
            </div>
            <div style={{ fontSize: '11px', fontFamily: 'monospace', color: '#8592A8' }}>
              <div>Pointer X: {(trackingState.pointerX * 100).toFixed(1)}%</div>
              <div>Pointer Y: {(trackingState.pointerY * 100).toFixed(1)}%</div>
              <div style={{ color: '#60A5FA', marginTop: '6px' }}>
                Yaw {trackingState.applied.headRotateY.toFixed(1)}° / Pitch{' '}
                {trackingState.applied.headRotateX.toFixed(1)}° / Roll{' '}
                {trackingState.applied.headRotateZ.toFixed(1)}°
              </div>
              <div style={{ color: '#34D399', marginTop: '4px' }}>
                Pupils X {trackingState.applied.pupilX.toFixed(1)}px / Y{' '}
                {trackingState.applied.pupilY.toFixed(1)}px
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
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
                LayeredAvatar 2.0
              </span>
              <span
                style={{
                  fontSize: '10px',
                  background: '#1E2A40',
                  color: '#7FB0FF',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontWeight: 600,
                  fontFamily: 'monospace',
                }}
              >
                {behavior.state} · {behavior.expression}
              </span>
            </div>
            <div
              id="avatar-rig-card"
              style={{
                background: '#0B1220',
                border: '2px solid #1E2A40',
                borderRadius: '16px',
                padding: '16px',
                display: 'inline-block',
                boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              }}
            >
              {avatarMounted ? (
                <LayeredAvatar
                  key={mountId}
                  ref={avatarRef}
                  size={avatarSize}
                  enableBreathing={enableBreathing}
                  enableHeadMovement={enableHeadMovement}
                  enableEyeTracking={enableEyeTracking}
                  enableBlinking={enableBlinking}
                  enableIdleBehaviors={enableIdleBehaviors}
                  autoPlayGreeting={autoPlayGreeting}
                  reducedMotionMode={forceReducedMotion ? 'force' : 'auto'}
                  forcedDirection={forcedCoords ? { x: forcedCoords.x, y: forcedCoords.y } : null}
                  lockHead={lockHead}
                  lockEyes={lockEyes}
                  zoomMode={zoomMode}
                  onTrackingChange={handleTrackingChange}
                  onBehaviorChange={setBehavior}
                />
              ) : (
                <div
                  style={{
                    width: avatarSize,
                    aspectRatio: '921 / 1152',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#8592A8',
                    fontSize: 13,
                  }}
                >
                  Avatar unmounted
                </div>
              )}
            </div>
          </div>

          {showOriginal && zoomMode === 'full' && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ marginBottom: '10px' }}>
                <span style={{ fontSize: '14px', fontWeight: 600, color: '#8592A8' }}>
                  Reference (idle.webp)
                </span>
              </div>
              <div
                style={{
                  background: '#0B1220',
                  border: '2px solid #1E2A40',
                  borderRadius: '16px',
                  padding: '16px',
                  display: 'inline-block',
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

      <div
        style={{
          marginTop: '36px',
          background: '#0B1220',
          border: '1px solid #1A263D',
          borderRadius: '12px',
          padding: '20px',
          maxWidth: '960px',
        }}
      >
        <h2
          style={{
            fontSize: '14px',
            fontWeight: 600,
            marginBottom: '12px',
            color: '#7FB0FF',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          Behavior Priority Rules
        </h2>
        <table style={{ width: '100%', fontSize: '13px', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ color: '#8592A8', textAlign: 'left', borderBottom: '1px solid #1A263D' }}>
              <th style={{ padding: '8px 12px' }}>Priority</th>
              <th style={{ padding: '8px 12px' }}>State</th>
              <th style={{ padding: '8px 12px' }}>Notes</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['100', 'critical', 'Stop/reset and unmount. Always wins.'],
              ['80', 'intro_greeting', 'Scripted welcome. Pointer tracking cannot interrupt.'],
              ['70', 'return_to_idle', 'Smooth unwind after a temporary behavior.'],
              ['60', 'celebration', 'Brief positive flourish.'],
              ['50', 'contextual_reaction', 'Section events via notifyAvatarContext().'],
              ['40', 'hover_reaction', 'Direct avatar hover (wink, cooldown 9s).'],
              ['30', 'thinking', 'Relaxed gaze after pointer inactivity.'],
              ['20', 'tracking', 'Live head/eye follow when allowed.'],
              ['10', 'idle', 'Breathing, blinks, rare smile, look-away.'],
            ].map((row) => (
              <tr key={row[1]} style={{ borderBottom: '1px solid #121C2B' }}>
                <td style={{ padding: '8px 12px', color: '#2E7CFF', fontWeight: 600 }}>{row[0]}</td>
                <td style={{ padding: '8px 12px', color: '#E8EEF9', fontFamily: 'monospace' }}>
                  {row[1]}
                </td>
                <td style={{ padding: '8px 12px', color: '#8592A8' }}>{row[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ color: '#64748B', fontSize: '12px', marginTop: '12px', lineHeight: 1.5 }}>
          Greeting uses the authentic <code>wave.webp</code> pose as a full-body overlay. The
          layered torso has crossed arms, so there is no independent arm layer to swing. Happy
          uses the existing mouth morph on the live rig. Wow, wink, sleepy, shades, and laptop
          use their source artwork with a 220ms crossfade because those faces/props are not
          extracted layers.
        </p>
      </div>
    </div>
  );
};

const selectStyle: React.CSSProperties = {
  background: '#131C2E',
  color: '#E8EEF9',
  border: '1px solid #233452',
  borderRadius: '6px',
  padding: '8px 12px',
  fontSize: '13px',
  flex: 1,
  outline: 'none',
  cursor: 'pointer',
};

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2
      style={{
        fontSize: '14px',
        fontWeight: 600,
        margin: '12px 0 10px',
        color: '#7FB0FF',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
      }}
    >
      {children}
    </h2>
  );
}

function ActionButton({
  label,
  onClick,
  id,
}: {
  label: string;
  onClick: () => void;
  id?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      onClick={onClick}
      style={{
        background: '#111A2C',
        color: '#E8EEF9',
        border: '1px solid #1C2942',
        borderRadius: '6px',
        padding: '8px 10px',
        fontSize: '12px',
        fontWeight: 600,
        cursor: 'pointer',
      }}
    >
      {label}
    </button>
  );
}

function DebugRow({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: '12px',
        fontSize: '11px',
        fontFamily: 'monospace',
        marginBottom: '4px',
      }}
    >
      <span style={{ color: '#8592A8' }}>{label}</span>
      <span style={{ color: accent ?? '#E8EEF9', fontWeight: 600, textAlign: 'right' }}>{value}</span>
    </div>
  );
}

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
