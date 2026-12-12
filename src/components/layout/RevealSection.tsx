import React from 'react'

interface RevealSectionProps {
  children: React.ReactNode
  className?: string
  id?: string
}

/**
 * Clean non-transform wrapper so nested GSAP ScrollTrigger sections measure exact geometry.
 * Each section owns its own coordinated heading/content reveals.
 */
export const RevealSection: React.FC<RevealSectionProps> = ({
  children,
  className = '',
  id,
}) => {
  return (
    <div id={id} className={className}>
      {children}
    </div>
  )
}
