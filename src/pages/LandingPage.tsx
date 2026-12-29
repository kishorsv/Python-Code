import React, { useEffect } from 'react';
import { AboutSection } from '../components/landing/AboutSection';
import { AiDevelopmentSection } from '../components/landing/AiDevelopmentSection';
import { FeaturesSection } from '../components/landing/FeaturesSection';
import { FinalCtaSection } from '../components/landing/FinalCtaSection';
import { HeroSection } from '../components/landing/HeroSection';
import { HowItWorksSection } from '../components/landing/HowItWorksSection';
import { LandingFooter } from '../components/landing/LandingFooter';
import { LandingNavbar } from '../components/landing/LandingNavbar';

interface LandingPageProps {
  onNavigateIde: (search?: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigateIde }) => {
  useEffect(() => {
    // Landing page always stays in AQENIX signature obsidian dark theme
    document.documentElement.setAttribute('data-theme', 'dark');
    document.title = 'AQENIX — AI-Powered Python Development Platform';
  }, []);

  return (
    <div className="min-h-screen bg-[#06070c] text-slate-100 aq-animate-enter">
      <LandingNavbar onLaunchIde={onNavigateIde} />
      <main>
        <HeroSection onLaunchIde={onNavigateIde} />
        <FeaturesSection onLaunchIde={onNavigateIde} />
        <HowItWorksSection />
        <AiDevelopmentSection onLaunchIde={onNavigateIde} />
        <AboutSection />
        <FinalCtaSection onLaunchIde={onNavigateIde} />
      </main>
      <LandingFooter onLaunchIde={onNavigateIde} />
    </div>
  );
};
