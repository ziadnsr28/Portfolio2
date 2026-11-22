import React from 'react'
import { Frame } from './components/layout/Frame'
import { Navbar } from './components/layout/Navbar'
import { RevealSection } from './components/layout/RevealSection'
import { Hero } from './components/sections/Hero'
import { About } from './components/sections/About'
import { TechStack } from './components/sections/TechStack'
import { Projects } from './components/sections/Projects'
import { Experience } from './components/sections/Experience'
import { Contact } from './components/sections/Contact'
import { Footer } from './components/layout/Footer'
import { BackToTop } from './components/ui/BackToTop'
import { WhatsAppButton } from './components/ui/WhatsAppButton'
import { AnimatedIntro } from './components/intro/AnimatedIntro'

export const App: React.FC = () => {
  return (
    <Frame>
      <AnimatedIntro />
      <Navbar />
      <main>
        <Hero />
        <RevealSection>
          <About />
        </RevealSection>
        <RevealSection>
          <TechStack />
        </RevealSection>
        <RevealSection>
          <Projects />
        </RevealSection>
        <RevealSection>
          <Experience />
        </RevealSection>
        <RevealSection>
          <Contact />
        </RevealSection>
      </main>
      <Footer />
      <BackToTop />
      <WhatsAppButton />
    </Frame>
  )
}

export default App
