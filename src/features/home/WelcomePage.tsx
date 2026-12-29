import React from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import { AppShell } from '../../components';
import shukaMainArtwork from '../../assets/shukaji/main.png';

interface WelcomePageProps {
  onStartLearning: () => void;
  onStartTour?: () => void;
}

export const WelcomePage: React.FC<WelcomePageProps> = ({ onStartLearning, onStartTour }) => (
  <AppShell
    ariaLabelledBy="welcome-title"
    className="gq-welcome bg-[#1E2966] dark:bg-[#111626] text-white"
    showScrollHint={false}
    utilityMaxWidthClassName="max-w-[430px]"
  >
    <main className="gq-welcome-layout relative isolate flex h-full min-h-0 w-full flex-col overflow-hidden px-8">
      <div className="mx-auto flex h-full min-h-0 w-full max-w-[390px] flex-col items-center">
        <div className="gq-welcome-content flex min-h-0 w-full flex-1 flex-col items-center justify-center">
          <div className="gq-welcome-bubble relative z-20 w-full max-w-[280px] rounded-[22px] bg-white dark:bg-[#1B2238] dark:border dark:border-[#3A466D] px-[18px] py-[14px] text-center text-[15px] font-bold leading-[1.4] text-[#1E2966] dark:text-[#F3EFE4]">
            Namaskāraḥ, learner! I’m Śukadeva, call me Śukaji.
            <span
              aria-hidden="true"
              className="absolute -bottom-[7px] left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 rounded-[3px] bg-white dark:bg-[#1B2238] dark:border-r dark:border-b dark:border-[#3A466D]"
            />
          </div>

          <div className="gq-welcome-mascot-stage relative mt-14 h-[187px] w-[168px] shrink-0">
            <svg
              aria-hidden="true"
              viewBox="0 0 210 210"
              className="pointer-events-none absolute left-[-21px] top-[-29px] h-[210px] w-[210px] overflow-visible"
            >
              <defs>
                <radialGradient id="gq-welcome-aura" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.14" />
                  <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </radialGradient>
                <path
                  id="gq-welcome-ring-path"
                  d="M25,105 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"
                />
              </defs>
              <circle className="gq-welcome-ring-glow" cx="105" cy="105" r="104" fill="url(#gq-welcome-aura)" />
              <circle cx="105" cy="105" r="96" fill="none" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1.2" />
              <g className="gq-welcome-ring-spin" style={{ transformOrigin: '105px 105px' }}>
                <text fill="#FFFFFF" fontSize="10.5" fontWeight="800" letterSpacing="1">
                  <textPath href="#gq-welcome-ring-path" textLength="503" lengthAdjust="spacing">
                    <tspan fill="#8DBBFF">NOUN</tspan>
                    <tspan fill="#FFFFFF" fillOpacity="0.45">&nbsp;&nbsp;•&nbsp;&nbsp;</tspan>
                    <tspan fill="#FFA6C0">PRONOUN</tspan>
                    <tspan fill="#FFFFFF" fillOpacity="0.45">&nbsp;&nbsp;•&nbsp;&nbsp;</tspan>
                    <tspan fill="#7FE3AE">VERB</tspan>
                    <tspan fill="#FFFFFF" fillOpacity="0.45">&nbsp;&nbsp;•&nbsp;&nbsp;</tspan>
                    <tspan fill="#FFB68C">ADVERB</tspan>
                    <tspan fill="#FFFFFF" fillOpacity="0.45">&nbsp;&nbsp;•&nbsp;&nbsp;</tspan>
                    <tspan fill="#FFC53D">ADJECTIVE</tspan>
                    <tspan fill="#FFFFFF" fillOpacity="0.45">&nbsp;&nbsp;•&nbsp;&nbsp;</tspan>
                    <tspan fill="#C9B6FF">PREPOSITION</tspan>
                    <tspan fill="#FFFFFF" fillOpacity="0.45">&nbsp;&nbsp;•&nbsp;&nbsp;</tspan>
                  </textPath>
                </text>
              </g>
            </svg>

            <div className="gq-welcome-mascot-enter absolute inset-0 z-10">
              <img
                src={shukaMainArtwork}
                alt="Śukaji, a friendly green parrot with round glasses and a yellow scarf, sitting on a branch"
                draggable={false}
                className="gq-welcome-mascot block h-auto w-[168px] object-contain"
              />
            </div>
          </div>

          <div className="gq-welcome-title-block mt-7 text-center">
            <h1
              id="welcome-title"
              className="gq-welcome-title m-0 whitespace-nowrap text-[42px] font-extrabold leading-[1.05] tracking-[-0.02em]"
            >
              <span className="text-white">Grammar</span>{' '}
              <span className="text-[#FFC53D]">Quest</span>
            </h1>
            <p className="mt-[10px] text-[16px] font-medium leading-[1.4] text-white/80">
              Grammar that makes you giggle.
            </p>
          </div>
        </div>

        <div className="gq-welcome-actions flex w-full shrink-0 flex-col items-center gap-2 pb-[calc(28px+env(safe-area-inset-bottom,0px))]">
          <button
            type="button"
            onClick={onStartLearning}
            className="gq-welcome-button inline-flex h-[58px] min-h-[44px] w-full max-w-[326px] items-center justify-center gap-2.5 rounded-[29px] bg-[#FFC53D] px-5 text-[18px] font-extrabold text-[#1E2966] shadow-[0_5px_0_#D9A21B] transition-[filter,transform,box-shadow] hover:brightness-105 active:translate-y-[3px] active:shadow-[0_2px_0_#D9A21B]"
          >
            Start learning
            <ArrowRight className="h-[22px] w-[22px]" strokeWidth={2.6} aria-hidden="true" />
          </button>

          {onStartTour ? (
            <button
              type="button"
              onClick={onStartTour}
              className="inline-flex h-[48px] min-h-[44px] items-center justify-center gap-2 bg-transparent px-[18px] text-[15px] font-bold text-white/[0.88] transition-colors hover:text-white"
            >
              <Compass className="h-[18px] w-[18px]" strokeWidth={2.1} aria-hidden="true" />
              Take a quick tour
            </button>
          ) : null}
        </div>
      </div>
    </main>
  </AppShell>
);
