import React, { useState } from 'react';
import { Avatar } from '../components/avatar/Avatar';
import { Mood, ALL_MOODS, MOOD_PRIORITY } from '../types/avatar';

export const AvatarTestPage: React.FC = () => {
  const [activeMood, setActiveMood] = useState<Mood>('idle');
  const [activeSource, setActiveSource] = useState<string>('base');
  const [activePriority, setActivePriority] = useState<number>(MOOD_PRIORITY.base);

  // Toggles for behaviors
  const [enableBlink, setEnableBlink] = useState(true);
  const [enableGaze, setEnableGaze] = useState(true);
  const [enableHover, setEnableHover] = useState(true);
  const [enableTrigger, setEnableTrigger] = useState(true);
  const [enableFastScroll, setEnableFastScroll] = useState(true);
  const [enableInactivity, setEnableInactivity] = useState(true);
  const [enableParallax, setEnableParallax] = useState(true);

  // Manual mood override handler
  const [manualOverride, setManualOverride] = useState<Mood | null>(null);

  const handleMoodChange = (mood: Mood, source: string, priority: number) => {
    setActiveMood(mood);
    setActiveSource(source);
    setActivePriority(priority);
  };

  const setManualMood = (mood: Mood) => {
    setManualOverride(mood);
    // Dispatch custom event or let trigger handle it
    const el = document.getElementById('avatar-manual-trigger');
    if (el) {
      el.setAttribute('data-avatar-mood', mood);
      el.dispatchEvent(new Event('mouseenter', { bubbles: true }));
    }
  };

  const clearManual = () => {
    setManualOverride(null);
    const el = document.getElementById('avatar-manual-trigger');
    if (el) {
      el.dispatchEvent(new Event('mouseleave', { bubbles: true }));
    }
  };

  return (
    <div
      style={{
        ['--bg-test' as string]: '#04060C',
        ['--glow-test' as string]: '#0F2A6B',
      }}
      className="min-h-screen bg-[var(--bg-test)] text-white p-6 sm:p-10 font-sans flex flex-col items-center justify-between relative overflow-x-hidden"
    >
      {/* Hidden element for manual override dispatching */}
      <div id="avatar-manual-trigger" style={{ display: 'none' }} />

      {/* Header Info */}
      <header className="w-full max-w-5xl flex items-center justify-between border-b border-white/10 pb-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-mono font-bold tracking-tight text-white flex items-center gap-3">
            <span className="w-3 h-3 bg-emerald-400 rounded-full animate-ping inline-block" />
            AVATAR ENGINE TEST BENCH
          </h1>
          <p className="text-xs text-white/50 font-mono mt-1">
            Isolated QA & Verification Environment (DEV-ONLY)
          </p>
        </div>

        {/* Live Readout Badge */}
        <div className="flex items-center gap-3 bg-white/5 border border-white/15 px-4 py-2 rounded">
          <div className="text-right font-mono">
            <div className="text-[10px] text-white/40 uppercase tracking-widest">Active Mood</div>
            <div className="text-sm font-bold text-emerald-400 uppercase tracking-wider">
              {activeMood}
            </div>
          </div>
          <div className="h-6 w-px bg-white/15" />
          <div className="text-left font-mono text-[11px]">
            <span className="text-white/40">Src:</span>{' '}
            <span className="text-cyan-300 font-semibold">{activeSource}</span>
            <br />
            <span className="text-white/40">Pri:</span>{' '}
            <span className="text-amber-300 font-semibold">{activePriority}</span>
          </div>
        </div>
      </header>

      {/* Main Avatar Stage with Scoped Radial Glow */}
      <main className="relative flex flex-col items-center justify-center my-6">
        {/* Radial Background Glow behind avatar */}
        <div
          style={{
            background: 'radial-gradient(circle, var(--glow-test) 0%, transparent 70%)',
          }}
          className="absolute w-[500px] h-[500px] rounded-full pointer-events-none opacity-80 blur-2xl z-0"
        />

        {/* Avatar Component */}
        <div className="relative z-10 w-[280px] sm:w-[340px] md:w-[380px] drop-shadow-2xl">
          <Avatar
            enableBlink={enableBlink}
            enableGaze={enableGaze}
            enableHover={enableHover}
            enableTrigger={enableTrigger}
            enableFastScroll={enableFastScroll}
            enableInactivity={enableInactivity}
            enableParallax={enableParallax}
            onMoodChange={handleMoodChange}
          />
        </div>
      </main>

      {/* Control Panel Section */}
      <section className="w-full max-w-5xl bg-white/5 border border-white/10 rounded-lg p-6 backdrop-blur-md z-20 space-y-6">
        {/* 11 Mood Buttons Grid */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-white/70">
              1. Direct Mood Switcher (Manual Override & Inspection)
            </span>
            {manualOverride && (
              <button
                onClick={clearManual}
                className="text-[11px] font-mono text-amber-400 hover:underline cursor-pointer"
              >
                Clear Manual Override [Active: {manualOverride}]
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {ALL_MOODS.map((mood) => {
              const isSelected = activeMood === mood;
              return (
                <button
                  key={mood}
                  onClick={() => setManualMood(mood)}
                  className={`flex flex-col items-start p-2.5 rounded border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-lg'
                      : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/80'
                  }`}
                >
                  <span className="text-xs font-mono font-bold uppercase tracking-wide">
                    {mood}
                  </span>
                  <span className="text-[9px] font-mono text-white/40 mt-1">
                    {mood} -&gt; /avatar/{mood}.webp
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Behavior Toggles */}
        <div className="border-t border-white/10 pt-4">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-white/70 block mb-3">
            2. Autonomous Behaviors (Toggles)
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={enableBlink}
                onChange={(e) => setEnableBlink(e.target.checked)}
                className="accent-emerald-400"
              />
              <span>Blink (2.5 - 5s)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={enableGaze}
                onChange={(e) => setEnableGaze(e.target.checked)}
                className="accent-emerald-400"
              />
              <span>Gaze (Cursor Tracking)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={enableHover}
                onChange={(e) => setEnableHover(e.target.checked)}
                className="accent-emerald-400"
              />
              <span>Hover Wink (600ms)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={enableFastScroll}
                onChange={(e) => setEnableFastScroll(e.target.checked)}
                className="accent-emerald-400"
              />
              <span>Fast Scroll (Wow)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={enableInactivity}
                onChange={(e) => setEnableInactivity(e.target.checked)}
                className="accent-emerald-400"
              />
              <span>Inactivity (15s Sleepy)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={enableParallax}
                onChange={(e) => setEnableParallax(e.target.checked)}
                className="accent-emerald-400"
              />
              <span>Parallax (Tilt/Shift)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={enableTrigger}
                onChange={(e) => setEnableTrigger(e.target.checked)}
                className="accent-emerald-400"
              />
              <span>Trigger Elements</span>
            </label>
          </div>
        </div>

        {/* Sample Delegated Triggers */}
        <div className="border-t border-white/10 pt-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-white/70 block mb-1">
              3. Delegated Trigger Elements Proof
            </span>
            <p className="text-[11px] font-mono text-white/40">
              Hover or focus the buttons below to trigger respective avatar moods via data-avatar-mood.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              data-avatar-mood="happy"
              className="px-4 py-2 border border-yellow-400/50 bg-yellow-400/10 text-yellow-300 font-mono text-xs font-semibold rounded hover:bg-yellow-400/20 transition cursor-pointer"
            >
              Hover me -&gt; "happy"
            </button>

            <button
              data-avatar-mood="shades"
              className="px-4 py-2 border border-purple-400/50 bg-purple-400/10 text-purple-300 font-mono text-xs font-semibold rounded hover:bg-purple-400/20 transition cursor-pointer"
            >
              Hover me -&gt; "shades"
            </button>
          </div>
        </div>
      </section>

      {/* Extra vertical spacer to test fast scroll */}
      <div className="h-96 w-full flex items-center justify-center text-white/20 font-mono text-xs tracking-widest mt-12">
        [ SCROLL RAPIDLY HERE TO TRIGGER "WOW" (PRIORITY 50) ]
      </div>
    </div>
  );
};

export default AvatarTestPage;
