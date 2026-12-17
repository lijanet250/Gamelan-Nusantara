import React, { useState } from 'react';
import { ArrowDown, Menu, Volume2, X } from 'lucide-react';
import { gamelanSynth } from './audio/gamelanSynth';
import { CulturalGallery } from './components/CulturalGallery';
import { HistoryAndTypes } from './components/HistoryAndTypes';
import { InstrumentsCatalog } from './components/InstrumentsCatalog';
import { QuizModule } from './components/QuizModule';
import { ScalesAndRhythmLab } from './components/ScalesAndRhythmLab';
import { VirtualSimulator } from './components/VirtualSimulator';
import { GENERATED_IMAGES } from './data/gamelanData';

type AppView = 'simulator' | 'instruments' | 'theory' | 'history' | 'gallery' | 'quiz';

const NAV_ITEMS: Array<{ id: Exclude<AppView, 'quiz'>; label: string }> = [
  { id: 'simulator', label: 'Simulator' },
  { id: 'instruments', label: 'Instruments' },
  { id: 'theory', label: 'Scales & Rhythm' },
  { id: 'history', label: 'History' },
  { id: 'gallery', label: 'Gallery' },
];

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('simulator');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);
  const [gongPreviewing, setGongPreviewing] = useState<boolean>(false);

  const navigateTo = (view: AppView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSimulator = () => {
    const el = document.getElementById('simulator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleHeroGong = () => {
    gamelanSynth.strikeBronze('gongAgeng', 58, { keyId: 'hero-gong' });
    setGongPreviewing(true);
    setTimeout(() => setGongPreviewing(false), 900);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#1C1917]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#E5DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('simulator')}
            className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            Gamelan Nusantara
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E]"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const isCurrent = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isCurrent
                      ? 'text-[#1C1917] border-[#9A6B16]'
                      : 'border-transparent hover:text-[#1C1917] hover:border-[#D6CEBE]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('quiz')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'quiz'
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-[#9A6B16] hover:bg-[#7D5510] text-white'
              }`}
            >
              Take Quiz
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-lg text-[#1C1917] hover:bg-[#F2EDE4] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-[#E5DEC9] bg-[#FAF8F4] px-4 py-3 space-y-1"
            aria-label="Mobile navigation"
          >
            {NAV_ITEMS.map((item) => {
              const isCurrent = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#F2EDE4] text-[#9A6B16]'
                      : 'text-[#1C1917] hover:bg-[#F2EDE4]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeView === 'simulator' && (
          <>
            {/* Editorial Exhibition Hero */}
            <section
              aria-label="Introduction to Gamelan Nusantara"
              className="border-b border-[#E5DEC9] bg-[#F6F2EA]"
            >
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                  {/* Left Hero Copy */}
                  <div className="lg:col-span-6 flex flex-col justify-between gap-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                        <span className="font-medium text-[#9A6B16]">
                          Indonesian Musical Heritage
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>UNESCO Intangible Cultural Heritage</span>
                      </div>

                      <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-[#1C1917] leading-[1.12] text-balance max-w-xl">
                        Living Bronze Harmony of the Archipelago
                      </h1>

                      <p className="mt-4 text-sm sm:text-base text-[#57534E] leading-relaxed max-w-xl">
                        Experience Indonesia&rsquo;s traditional bronze percussion orchestra. Strike authentic Sléndro and Pélog instruments in the live studio below, uncover centuries of Javanese, Balinese, and Sundanese craft, and hear how every gong cycle breathes together.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={scrollToSimulator}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#9A6B16] hover:bg-[#7D5510] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <ArrowDown className="w-4 h-4" />
                        Play Virtual Gamelan
                      </button>

                      <button
                        type="button"
                        onClick={handleHeroGong}
                        className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          gongPreviewing
                            ? 'bg-[#1E3A5F] text-white border-[#172B47]'
                            : 'bg-[#FAF8F4] hover:bg-[#EAE2D3] text-[#1C1917] border-[#D6CEBE]'
                        }`}
                      >
                        <Volume2 className="w-4 h-4" />
                        {gongPreviewing ? 'Gong Ageng Resonating...' : 'Strike Gong Ageng'}
                      </button>
                    </div>
                  </div>

                  {/* Right Hero Media */}
                  <div className="lg:col-span-6 flex flex-col">
                    <div className="flex-1 rounded-2xl overflow-hidden border border-[#D6CEBE] bg-[#EAE2D3] min-h-[240px]">
                      {!heroImgFailed ? (
                        <img
                          src={GENERATED_IMAGES.heroPendopo}
                          alt="Traditional Javanese gamelan bronze orchestra inside an open-air carved teakwood pendopo pavilion"
                          referrerPolicy="no-referrer"
                          onError={() => setHeroImgFailed(true)}
                          className="w-full h-full lg:h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EFEAE0] to-[#DFD5C2]">
                          <span className="font-display text-xl text-[#1C1917]">
                            Pendopo Gamelan Ensemble
                          </span>
                          <span className="mt-1 text-xs text-[#57534E]">
                            Yogyakarta &amp; Surakarta Court Tradition
                          </span>
                        </div>
                      )}
                    </div>
                    <p className="mt-2 text-xs italic text-[#57534E]">
                      Fig. 1 — Javanese bronze Saron, Bonang, and suspended Gong Ageng arranged in an open-air teakwood pendopo.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Primary Feature: Virtual Gamelan Simulator */}
            <VirtualSimulator />

            {/* Guided Exploration Strip */}
            <section
              aria-label="Explore More Modules"
              className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-12"
            >
              <div className="pt-8 border-t border-[#E5DEC9] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {(
                  [
                    {
                      view: 'instruments' as const,
                      title: 'Instrument Archive',
                      desc: 'Inspect photos, roles, and audio samples of 10 classic instruments.',
                    },
                    {
                      view: 'theory' as const,
                      title: 'Scales & Rhythms',
                      desc: 'Explore Sléndro vs. Pélog tuning, Gongan cycles, and Kotekan.',
                    },
                    {
                      view: 'history' as const,
                      title: 'History & Traditions',
                      desc: 'Trace gamelan from Borobudur reliefs to Java, Bali, and Sunda.',
                    },
                    {
                      view: 'gallery' as const,
                      title: 'Cultural Gallery',
                      desc: 'Discover Wayang Kulit, temple ceremonies, and court concerts.',
                    },
                  ]
                ).map((card) => (
                  <button
                    key={card.view}
                    type="button"
                    onClick={() => navigateTo(card.view)}
                    className="text-left p-5 rounded-2xl bg-[#F2EDE4] hover:bg-[#EAE2D3] border border-[#E5DEC9] transition-colors cursor-pointer"
                  >
                    <h3 className="text-base font-semibold text-[#1C1917]">{card.title}</h3>
                    <p className="mt-1.5 text-xs text-[#57534E] leading-relaxed">
                      {card.desc}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {activeView === 'instruments' && <InstrumentsCatalog />}
        {activeView === 'theory' && <ScalesAndRhythmLab />}
        {activeView === 'history' && <HistoryAndTypes />}
        {activeView === 'gallery' && <CulturalGallery />}
        {activeView === 'quiz' && <QuizModule />}
      </main>

      {/* Quiet Curatorial Footer */}
      <footer className="border-t border-[#E5DEC9] bg-[#F2EDE4]/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#57534E]">
          <p>
            <span className="font-display font-semibold text-[#1C1917]">Gamelan Nusantara</span>
            <span aria-hidden="true"> · </span>
            Preserving Indonesian bronze orchestra heritage through interactive sound.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigateTo('simulator')}
              className="hover:text-[#1C1917] cursor-pointer"
            >
              Simulator
            </button>
            <button
              type="button"
              onClick={() => navigateTo('instruments')}
              className="hover:text-[#1C1917] cursor-pointer"
            >
              Instruments
            </button>
            <button
              type="button"
              onClick={() => navigateTo('theory')}
              className="hover:text-[#1C1917] cursor-pointer"
            >
              Scales &amp; Rhythm
            </button>
            <button
              type="button"
              onClick={() => navigateTo('quiz')}
              className="hover:text-[#1C1917] cursor-pointer"
            >
              Quiz
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
