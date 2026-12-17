import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { gamelanSynth, getScaleDegrees } from '../audio/gamelanSynth';
import { GAMELAN_TYPES, HISTORY_MILESTONES } from '../data/gamelanData';

export const HistoryAndTypes: React.FC = () => {
  const [selectedMilestoneIdx, setSelectedMilestoneIdx] = useState<number>(0);
  const [playingTypeId, setPlayingTypeId] = useState<string | null>(null);

  const activeMilestone = HISTORY_MILESTONES[selectedMilestoneIdx];

  const handleHearStyle = (id: string, scaleType: 'slendro' | 'pelog') => {
    setPlayingTypeId(id);
    const scale = getScaleDegrees(scaleType);
    const motif = id === 'balinese-kebyar' ? [0, 2, 4, 6, 4] : [1, 2, 3, 5, 4];
    gamelanSynth.setOmbak(id === 'balinese-kebyar');

    motif.forEach((degIdx, i) => {
      setTimeout(() => {
        const deg = scale[degIdx] ?? scale[0];
        const voice =
          id === 'gamelan-sekaten'
            ? 'demung'
            : id === 'sundanese-degung'
              ? 'bonang'
              : 'saron';
        gamelanSynth.strikeBronze(voice, deg.freq, {
          keyId: `style-${id}-${i}`,
        });
        if (i === motif.length - 1) {
          gamelanSynth.strikeBronze('gongAgeng', 58, { velocity: 0.7 });
          setTimeout(() => {
            gamelanSynth.setOmbak(true);
            setPlayingTypeId((curr) => (curr === id ? null : curr));
          }, 500);
        }
      }, i * (id === 'balinese-kebyar' ? 160 : 280));
    });
  };

  return (
    <section
      id="history"
      aria-label="History, Origins and Types of Gamelan"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-14"
    >
      {/* Editorial Essay + Interactive Historical Timeline */}
      <div className="pb-6 border-b border-[#E5DEC9]">
        <p className="text-xs font-medium tracking-wider uppercase text-[#9A6B16]">
          Historical Monograph &amp; Regional Lineages
        </p>
        <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1917] text-balance">
          Origins, Philosophy &amp; Living Traditions
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Essay Column */}
        <article className="lg:col-span-6 space-y-6">
          <p className="text-base text-[#1C1917] leading-relaxed first-letter:text-5xl first-letter:font-display first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#9A6B16]">
            Born in the bronze foundries and courtyard pavilions of the Indonesian archipelago, gamelan is more than a collection of percussion instruments—it is an acoustic embodiment of communal harmony. Derived from the Javanese root word <em>gamel</em> (to strike or handle with a mallet), a gamelan set is forged and tuned as a single inseparable family.
          </p>

          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
            According to Javanese cultural lore, Sang Hyang Guru created the first gong atop Mount Lawu to summon the deities across Java. Archaeological stone reliefs carved into the galleries of 9th-century Borobudur confirm that bronze gong-and-metallophone ensembles were already thriving across Java long before modern maritime empires.
          </p>

          {/* Editorial Pull Quote — Hairline top/bottom dividers */}
          <blockquote className="py-6 border-y border-[#D6CEBE]">
            <p className="text-xl sm:text-2xl font-display italic text-[#1C1917] leading-snug">
              &ldquo;No single bronze key stands above the ensemble; meaning emerges only when distinct voices interlock inside the circle of the gong.&rdquo;
            </p>
            <footer className="mt-2 text-xs text-[#57534E]">
              Core philosophy of <em>Gotong Royong</em> in traditional Indonesian karawitan
            </footer>
          </blockquote>

          <div className="grid grid-cols-3 gap-4 pt-2 border-t border-[#E5DEC9]">
            <div>
              <span className="block text-xl font-semibold font-mono-tabular text-[#1C1917]">
                8th C.
              </span>
              <span className="text-xs text-[#57534E]">Borobudur stone reliefs</span>
            </div>
            <div>
              <span className="block text-xl font-semibold font-mono-tabular text-[#1C1917]">
                Up to 75
              </span>
              <span className="text-xs text-[#57534E]">Instruments per Ageng set</span>
            </div>
            <div>
              <span className="block text-xl font-semibold font-mono-tabular text-[#1C1917]">
                2021
              </span>
              <span className="text-xs text-[#57534E]">UNESCO Heritage listing</span>
            </div>
          </div>
        </article>

        {/* Right Interactive Chronology */}
        <div className="lg:col-span-6 rounded-2xl bg-[#F2EDE4] border border-[#E5DEC9] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#1C1917]">
              Chronology of Indonesian Gamelan
            </h3>
            <span className="text-xs font-mono-tabular text-[#57534E]">
              0{selectedMilestoneIdx + 1} / 0{HISTORY_MILESTONES.length}
            </span>
          </div>

          {/* Era Selector List */}
          <div className="space-y-2">
            {HISTORY_MILESTONES.map((item, idx) => {
              const isSelected = idx === selectedMilestoneIdx;
              return (
                <button
                  key={item.era}
                  type="button"
                  onClick={() => setSelectedMilestoneIdx(idx)}
                  className={`w-full text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#FAF8F4] border-[#9A6B16] text-[#1C1917]'
                      : 'bg-[#FAF8F4]/50 border-transparent hover:bg-[#FAF8F4] text-[#57534E]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-mono-tabular font-semibold text-[#9A6B16]">
                      {item.era}
                    </span>
                    <span className="text-[11px] text-[#57534E] truncate">
                      {item.periodLabel}
                    </span>
                  </div>
                  <span className="block mt-1 text-sm font-semibold text-[#1C1917]">
                    {item.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Era Detail */}
          <div className="pt-4 border-t border-[#E5DEC9] space-y-2">
            <p className="text-xs font-medium text-[#1E3A5F]">
              {activeMilestone.culturalNote}
            </p>
            <p className="text-sm text-[#1C1917] leading-relaxed">
              {activeMilestone.summary}
            </p>
          </div>
        </div>
      </div>

      {/* Regional Types of Gamelan */}
      <div className="pt-8 border-t border-[#E5DEC9] space-y-6">
        <div>
          <h3 className="text-xl sm:text-2xl font-semibold text-[#1C1917]">
            Major Traditions Across Nusantara
          </h3>
          <p className="mt-1 text-sm text-[#57534E] max-w-2xl">
            Each island and royal court reshaped gamelan acoustics—from meditative Javanese court suites to blazing Balinese temple fireworks and lyrical Sundanese flute ensembles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {GAMELAN_TYPES.map((style) => {
            const isHearing = playingTypeId === style.id;
            return (
              <article
                key={style.id}
                className="rounded-2xl bg-[#F2EDE4] border border-[#E5DEC9] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-[#57534E]">
                    <span className="font-medium text-[#9A6B16]">{style.region}</span>
                    <span aria-hidden="true">·</span>
                    <span>{style.tempoCharacter}</span>
                  </div>

                  <h4 className="text-xl font-semibold text-[#1C1917]">
                    {style.name}
                  </h4>

                  <p className="text-sm text-[#57534E] leading-relaxed">
                    {style.description}
                  </p>

                  <dl className="pt-3 border-t border-[#E5DEC9] space-y-1.5 text-xs">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#57534E]">Signature Trait</dt>
                      <dd className="text-[#1C1917] font-medium text-right">
                        {style.signatureFeature}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#57534E]">Key Instruments</dt>
                      <dd className="text-[#1C1917] text-right">
                        {style.keyInstruments.join(' · ')}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => handleHearStyle(style.id, style.sampleScale)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      isHearing
                        ? 'bg-[#9A6B16] text-white border-[#78520E]'
                        : 'bg-[#FAF8F4] hover:bg-[#EAE2D3] text-[#1C1917] border-[#D6CEBE]'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    {isHearing ? 'Playing Motif...' : 'Hear Style Motif'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
