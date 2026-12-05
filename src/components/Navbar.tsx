import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { UESLogo } from './UESLogo';
import { Menu, X, ArrowUpRight, Sparkles } from 'lucide-react';
import siteConfig from '../data/siteConfig.json';
import { CONTAINER, BTN_ACCENT, BTN_MD, BTN_SM, FOCUS } from '../lib/styles';

interface NavbarProps {
  activeSection: string;
  onNavigate: (id: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onNavigate }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Escape closes the mobile drawer.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 border-b-2 border-[#1C1817] transition-all duration-300 ${
        isScrolled ? 'bg-[#FDF8F1]/90 backdrop-blur-md py-3' : 'bg-[#FDF8F1] py-4 sm:py-5'
      }`}
    >
      {/*
        The logo and the CTA sit on equal `flex-1` rails so the nav pill lands on
        the container's centre line regardless of how wide either of them is.
        `justify-between` only centred it when the two happened to match, which
        they never did.
      */}
      <div className={`${CONTAINER} flex items-center gap-4`}>
        {/* Left rail: UES Logo */}
        <div className="flex-1 min-w-0 flex justify-start">
          <button
            onClick={() => handleNavClick('hero')}
            aria-label="Undergraduate Economics Society, home"
            className={`rounded-xl p-1 transition-opacity hover:opacity-90 ${FOCUS}`}
          >
            {/*
              The wordmark is ~180px wide. It doesn't fit beside Join + the
              hamburger on a phone, nor beside the link pill between lg and xl,
              so it shows only from sm to lg and again from xl.
            */}
            <UESLogo size="md" wordmarkClassName="hidden sm:flex lg:hidden xl:flex" />
          </button>
        </div>

        {/* Center: Navigation Links floating bento pill */}
        <nav className="hidden lg:flex shrink-0 items-center gap-1 bg-white backdrop-blur-md rounded-full px-3 py-1.5">
          {siteConfig.navigation.centerLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`px-3.5 xl:px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors duration-200 ${FOCUS} ${
                  isActive
                    ? 'bg-[#B03A40] text-white'
                    : 'text-[#524B47] hover:text-[#2D0A0C] hover:bg-[#FDF8F1]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right rail: CTA on desktop, hamburger below it */}
        <div className="flex-1 min-w-0 flex justify-end items-center gap-2">
          <button
            onClick={() => handleNavClick(siteConfig.navigation.specialLink.id)}
            className={`group relative hidden lg:inline-flex ${BTN_ACCENT} px-5 py-2.5 text-xs`}
          >
            <span className="uppercase tracking-wider whitespace-nowrap">{siteConfig.navigation.specialLink.label}</span>
            <Sparkles className="w-3.5 h-3.5 transition-transform group-hover:rotate-12" />
          </button>

          <button
            onClick={() => handleNavClick(siteConfig.navigation.specialLink.id)}
            className={`lg:hidden ${BTN_ACCENT} ${BTN_SM} whitespace-nowrap`}
          >
            Join
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`lg:hidden p-2 rounded-xl text-[#1C1817] bg-white hover:bg-[#FDF8F1] ${FOCUS}`}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="lg:hidden bg-[#FDF8F1] border-b-2 border-[#1C1817] px-6 overflow-hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Capped to the screen so it scrolls on a landscape phone instead of running off the bottom. */}
            <div data-lenis-prevent className="flex flex-col gap-2 py-6 max-h-[calc(100svh-5rem)] overflow-y-auto overscroll-contain">
            {siteConfig.navigation.centerLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`w-full text-left px-4 py-3 rounded-xl text-base font-bold transition-colors ${FOCUS} ${
                    isActive
                      ? 'bg-[#B03A40] text-white'
                      : 'bg-white text-[#1C1817] hover:bg-[#F3E9DC]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
            <button
              onClick={() => handleNavClick(siteConfig.navigation.specialLink.id)}
              className={`${BTN_ACCENT} mt-2 w-full px-4 py-3 text-base`}
            >
              <span>{siteConfig.navigation.specialLink.label}</span>
              <ArrowUpRight className="w-5 h-5" />
            </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
