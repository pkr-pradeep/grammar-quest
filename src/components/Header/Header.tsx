/**
 * ============================================================================
 * GRAMMAR QUEST — SHARED HEADER & RESPONSIVE NAVIGATION
 * ============================================================================
 * Provides separate, non-fixed shell slot components:
 *  - TopAppBar: Placed in AppShell Region B (Screen Header)
 *  - MobileBottomNav: Placed in AppShell Region F (Application Bottom Nav)
 * Desktop: Clean 64px top bar (Brand wordmark and 4 concise single-line links).
 * Mobile: Compact 48px top header + reserved bottom tab bar with >=44px targets.
 * ============================================================================
 */

import React from 'react';
import { BookOpen, Compass, Home, BarChart3, Moon, Sun } from 'lucide-react';
import type { AppSection } from '../../schemas/lesson.schema';
import { GrammarQuestEmblem } from '../illustrations/Characters';
import { useTheme } from '../../hooks/useTheme';

export interface HeaderProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
}

interface NavItem {
  id: AppSection;
  label: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'missions', label: 'Lessons', Icon: Compass },
  { id: 'guide', label: 'Guide', Icon: BookOpen },
  { id: 'progress', label: 'Progress', Icon: BarChart3 },
];

export const TopAppBar: React.FC<HeaderProps> = ({
  activeSection,
  onNavigate,
}) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header>
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-12 md:h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2.5 min-h-[44px] text-left cursor-pointer rounded-[12px] pr-2"
          aria-label="Grammar Quest Home"
        >
          <GrammarQuestEmblem className="w-8 h-8 md:w-9 md:h-9 shrink-0" />
          <span className="font-heading text-lg md:text-xl font-semibold tracking-tight whitespace-nowrap text-[#263A70] dark:text-[#F3EFE4]">
            Grammar <span className="text-[#E07F07] dark:text-[#FFC64B]">Quest</span>
          </span>
        </button>

        <div className="flex items-center gap-2">
          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1.5">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  aria-current={isActive ? 'page' : undefined}
                  data-tour={`nav-${id}`}
                  className={[
                    'inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-[12px]',
                    'text-sm font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer',
                    isActive
                      ? 'bg-[#FFF1D5] dark:bg-[#2C2314] text-[#263A70] dark:text-[#FFC64B]'
                      : 'text-[#4B5C8A] dark:text-[#B4B9CE] hover:text-[#263A70] dark:hover:text-[#F3EFE4] hover:bg-[#F7F5EE] dark:hover:bg-[#1E2640]',
                  ].join(' ')}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={2.2} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Compact icon-only theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] bg-transparent border-0 outline-none text-[#263A70] dark:text-[#FFC64B] hover:opacity-75 transition-opacity duration-150 cursor-pointer shrink-0 focus-visible:ring-2 focus-visible:ring-[#263A70] dark:focus-visible:ring-[#FFC64B] rounded-full"
          >
            {isDark ? (
              <Sun className="w-[20px] h-[20px]" strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Moon className="w-[20px] h-[20px]" strokeWidth={2.2} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export const MobileBottomNav: React.FC<HeaderProps> = ({
  activeSection,
  onNavigate,
}) => (
  <nav aria-label="Mobile navigation" className="px-2">
    <div className="grid grid-cols-4 h-12 max-w-md mx-auto items-center">
      {NAV_ITEMS.map(({ id, label, Icon }) => {
        const isActive = activeSection === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            aria-current={isActive ? 'page' : undefined}
            data-tour={`nav-${id}`}
            className={[
              'flex flex-col items-center justify-center min-h-[44px] rounded-[12px] mx-0.5 transition-colors duration-150 cursor-pointer',
              isActive
                ? 'bg-[#FCE9BE] dark:bg-[#2C2314] text-[#1B2559] dark:text-[#FFC64B]'
                : 'text-[#4B5C8A] dark:text-[#B4B9CE] hover:text-[#263A70] dark:hover:text-[#F3EFE4]',
            ].join(' ')}
          >
            <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 2} />
            <span className="text-xs font-medium leading-tight mt-0.5 whitespace-nowrap">
              {label}
            </span>
          </button>
        );
      })}
    </div>
  </nav>
);

export const Header: React.FC<HeaderProps> = (props) => (
  <>
    <TopAppBar {...props} />
    <MobileBottomNav {...props} />
  </>
);
