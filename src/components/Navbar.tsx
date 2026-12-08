import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { UESLogo } from './UESLogo';
import { Menu, X, ArrowUpRight, Sparkles, ChevronDown } from 'lucide-react';
import siteConfig from '../data/siteConfig.json';
import { SiteConfig } from '../types';
import { CONTAINER, BTN_ACCENT, BTN_SM, FOCUS } from '../lib/styles';

type NavLink = SiteConfig['navigation']['centerLinks'][number];

const CENTER_LINKS = siteConfig.navigation.centerLinks as NavLink[];

/** True when the current page is the link itself or one of its dropdown children. */
function isLinkActive(link: NavLink, activeSection: string): boolean {
  return link.children
    ? link.children.some((child) => child.id === activeSection)
    : link.id === activeSection;
}

/** Grace period before a hover-opened menu closes, so the cursor can cross the gap to it. */
const HOVER_CLOSE_DELAY_MS = 150;

/**
 * Desktop dropdown tab. Click toggles; pointer hover opens it too. Escape,
 * an outside click or picking an item closes it. The tab itself never navigates.
 */
const NavDropdown: React.FC<{
  link: NavLink & { children: NonNullable<NavLink['children']> };
  activeSection: string;
  onSelect: (id: string) => void;
}> = ({ link, activeSection, onSelect }) => {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const isActive = isLinkActive(link, activeSection);
  const menuId = `nav-menu-${link.id}`;

  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), HOVER_CLOSE_DELAY_MS);
  };

  useEffect(() => cancelClose, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return;
        cancelClose();
        setOpen(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') scheduleClose();
      }}
      onBlur={(e) => {
        // Keyboard users tabbing past the last item close the menu.
        if (!rootRef.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-1 px-3.5 xl:px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors duration-200 ${FOCUS} ${
          isActive
            ? 'bg-[#B03A40] text-white'
            : 'text-[#524B47] hover:text-[#2D0A0C] hover:bg-[#FDF8F1]'
        }`}
      >
        {link.label}
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          /* pt-3 is an invisible bridge, so moving the cursor down to the menu never leaves the hover area. */
          <motion.div
            id={menuId}
            className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50"
            initial={{ opacity: 0, y: reduce ? 0 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -6 }}
            transition={{ duration: reduce ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            <ul className="min-w-48 bg-white rounded-2xl p-1.5 border-2 border-[#1C1817] space-y-0.5">
              {link.children.map((child) => {
                const childActive = child.id === activeSection;
                return (
                  <li key={child.id}>
                    <button
                      type="button"
                      aria-current={childActive ? 'page' : undefined}
                      onClick={() => {
                        setOpen(false);
                        onSelect(child.id);
                      }}
                      className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${FOCUS} ${
                        childActive
                          ? 'bg-[#B03A40] text-white'
                          : 'text-[#524B47] hover:text-[#2D0A0C] hover:bg-[#FDF8F1]'
                      }`}
                    >
                      {child.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface NavbarProps {
  activeSection: string;
  onNavigate: (id: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onNavigate }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Which dropdown group is expanded in the mobile drawer.
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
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

  // Opening the drawer expands the group holding the current page.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const current = CENTER_LINKS.find((link) => link.children && isLinkActive(link, activeSection));
    setMobileGroup(current ? current.id : null);
  }, [mobileMenuOpen, activeSection]);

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
          {CENTER_LINKS.map((link) => {
            if (link.children) {
              return (
                <NavDropdown
                  key={link.id}
                  link={{ ...link, children: link.children }}
                  activeSection={activeSection}
                  onSelect={handleNavClick}
                />
              );
            }
            const isActive = isLinkActive(link, activeSection);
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
            {CENTER_LINKS.map((link) => {
              const isActive = isLinkActive(link, activeSection);
              if (link.children) {
                const expanded = mobileGroup === link.id;
                const groupId = `mobile-nav-${link.id}`;
                return (
                  <div key={link.id} className="flex flex-col gap-2">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={groupId}
                      onClick={() => setMobileGroup(expanded ? null : link.id)}
                      className={`w-full text-left px-4 py-3 rounded-xl text-base font-bold transition-colors flex items-center justify-between ${FOCUS} ${
                        isActive
                          ? 'bg-[#B03A40] text-white'
                          : 'bg-white text-[#1C1817] hover:bg-[#F3E9DC]'
                      }`}
                    >
                      {link.label}
                      <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {expanded && (
                        <motion.div
                          id={groupId}
                          className="overflow-hidden"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: reduce ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <div className="flex flex-col gap-2 pl-4 ml-4 border-l-2 border-[#1C1817]">
                            {link.children.map((child) => {
                              const childActive = child.id === activeSection;
                              return (
                                <button
                                  key={child.id}
                                  type="button"
                                  aria-current={childActive ? 'page' : undefined}
                                  onClick={() => handleNavClick(child.id)}
                                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${FOCUS} ${
                                    childActive
                                      ? 'bg-[#F07B41] text-white'
                                      : 'bg-white text-[#1C1817] hover:bg-[#F3E9DC]'
                                  }`}
                                >
                                  {child.label}
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }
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
