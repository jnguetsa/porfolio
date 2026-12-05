import { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Architecture3DSection } from './components/Architecture3DSection';
import { ContactSection } from './components/ContactSection';
import { ExperienceSection } from './components/ExperienceSection';
import { GsapMotion } from './components/GsapMotion';
import { Hero } from './components/Hero';
import { IntroLoader } from './components/IntroLoader';
import { MarqueeStrip } from './components/MarqueeStrip';
import { Navbar } from './components/Navbar';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { PreferencesProvider } from './context/PreferencesContext';
import type { ProjectItem } from './data/portfolio';

function PortfolioContent() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [introReady, setIntroReady] = useState(false);

  const handleIntroFinish = useCallback(() => {
    setIntroReady(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-zinc-900 transition-colors duration-300 dark:bg-[#050505] dark:text-[#F4F4F5]">
      <IntroLoader onFinish={handleIntroFinish} />
      <Navbar />
      <main>
        <Hero />
        <MarqueeStrip />
        <Architecture3DSection />
        <ProjectsSection onSelectProject={setSelectedProject} />
        <SkillsSection />
        <ExperienceSection />
        <ContactSection />
      </main>
      <GsapMotion introReady={introReady} />
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PreferencesProvider>
        <PortfolioContent />
      </PreferencesProvider>
    </MotionConfig>
  );
}
