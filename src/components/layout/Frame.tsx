import React from 'react'

interface FrameProps {
  children: React.ReactNode
}

export const Frame: React.FC<FrameProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] relative selection:bg-[var(--accent)] selection:text-white transition-colors duration-200">
      <div className="relative z-10 min-h-screen flex flex-col bg-[var(--bg)] pb-20 md:pb-0">
        {children}
      </div>
    </div>
  )
}
