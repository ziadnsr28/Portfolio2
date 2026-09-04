import React from 'react'

interface FrameProps {
  children: React.ReactNode
}

export const Frame: React.FC<FrameProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] relative selection:bg-[#C8FF00] selection:text-black transition-colors duration-200">
      {/* Outer Lime Framing Border */}
      <div className="fixed inset-0 border-[2px] border-[#C8FF00] pointer-events-none z-[110]" />
      
      {/* Subtle Background Tech Grid */}
      <div className="fixed inset-0 tech-grid pointer-events-none opacity-40 z-0" />

      {/* Main Page Container */}
      <div className="relative z-10 max-w-[1500px] mx-auto border-x border-[var(--border)] min-h-screen flex flex-col bg-[var(--bg)]">
        {children}
      </div>
    </div>
  )
}
