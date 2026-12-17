import React, { useMemo, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import { gamelanSynth } from '../audio/gamelanSynth';
import { InstrumentEntry, InstrumentFamily, INSTRUMENTS } from '../data/gamelanData';
import { InstrumentSvg } from './InstrumentSvg';

const FAMILIES: Array<'All' | InstrumentFamily> = [
  'All',
  'Colotomic',
  'Balungan',
  'Elaboration',
  'Rhythm',
];

export const InstrumentsCatalog: React.FC = () => {
  const [selectedFamily, setSelectedFamily] = useState<'All' | InstrumentFamily>('All');
  const [activeInstrument, setActiveInstrument] = useState<InstrumentEntry | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredInstruments = useMemo(() => {
    if (selectedFamily === 'All') return INSTRUMENTS;
    return INSTRUMENTS.filter((inst) => inst.family === selectedFamily);
  }, [selectedFamily]);

  const handleHearInstrument = (inst: InstrumentEntry, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setPlayingId(inst.id);
    if (inst.sampleVoice === 'kendang') {
      gamelanSynth.strikeKendang('dhung');
      setTimeout(() => gamelanSynth.strikeKendang('tak'), 190);
      setTimeout(() => gamelanSynth.strikeKendang('tong'), 360);
    } else {
      gamelanSynth.strikeBronze(inst.sampleVoice, inst.sampleFreq, {
        keyId: `catalog-${inst.id}`,
      });
    }
    setTimeout(() => {
      setPlayingId((curr) => (curr === inst.id ? null : curr));
    }, 650);
  };

  return (
    <section
      id="instruments"
      aria-label="Gamelan Instruments Catalog"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10"
    >
      {/* Header & Interactive Family Filter Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#E5DEC9]">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[#9A6B16]">
            Curatorial Instrument Archive
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1917] text-balance">
            Voices of the Bronze Ensemble
          </h2>
          <p className="mt-1.5 text-sm text-[#57534E] max-w-2xl">
            Every gamelan orchestra balances four complementary musical roles: structural gongs, core melody bars, intricate elaborators, and the tempo-leading drums.
          </p>
        </div>

        {/* Segmented Filter Controls */}
        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-[#EDE6D8] rounded-xl shrink-0"
          role="tablist"
          aria-label="Filter instruments by family"
        >
          {FAMILIES.map((family) => (
            <button
              key={family}
              type="button"
              role="tab"
              aria-selected={selectedFamily === family}
              onClick={() => setSelectedFamily(family)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedFamily === family
                  ? 'bg-[#FAF8F4] text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {family}
            </button>
          ))}
        </div>
      </div>

      {/* Instrument Grid */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredInstruments.map((inst) => {
          const showPhoto = Boolean(inst.image) && !failedImages[inst.id];
          const isHearing = playingId === inst.id;

          return (
            <article
              key={inst.id}
              className="group rounded-2xl bg-[#F2EDE4] border border-[#E5DEC9] overflow-hidden flex flex-col justify-between transition-colors hover:border-[#C9BC9F]"
            >
              <div>
                {/* Media Frame */}
                <div className="aspect-[4/3] w-full bg-[#EAE2D3] overflow-hidden relative border-b border-[#E5DEC9]">
                  {showPhoto ? (
                    <img
                      src={inst.image}
                      alt={`${inst.name} — ${inst.localSubtitle}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [inst.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <InstrumentSvg variant={inst.svgVariant} className="w-full h-full" />
                  )}
                </div>

                {/* Card Copy — Zero-Pill Unboxed Metadata */}
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-[#57534E]">
                    <span className="font-mono-tabular">{inst.accessionCode}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#9A6B16]">{inst.family}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{inst.region}</span>
                  </div>

                  <h3 className="mt-2 text-xl font-semibold text-[#1C1917] leading-snug">
                    {inst.name}
                  </h3>
                  <p className="text-xs font-medium text-[#78350F] mt-0.5">
                    {inst.localSubtitle}
                  </p>
                  <p className="mt-2.5 text-sm text-[#57534E] leading-relaxed">
                    {inst.shortRole}
                  </p>
                </div>
              </div>

              {/* Card Actions */}
              <div className="px-5 pb-5 pt-3 border-t border-[#E5DEC9]/80 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={(e) => handleHearInstrument(inst, e)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    isHearing
                      ? 'bg-[#9A6B16] text-white border-[#78520E]'
                      : 'bg-[#FAF8F4] hover:bg-[#EAE2D3] text-[#1C1917] border-[#D6CEBE]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  {isHearing ? 'Sounding...' : 'Hear Sample'}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveInstrument(inst)}
                  className="text-xs font-semibold text-[#1E3A5F] hover:text-[#9A6B16] underline-offset-4 hover:underline cursor-pointer whitespace-nowrap py-2"
                >
                  Inspect Details
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Museum Accession Detail Modal */}
      {activeInstrument && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-instrument-title"
          onClick={() => setActiveInstrument(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FAF8F4] border border-[#D6CEBE] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DEC9]">
              <div className="flex items-center gap-2 text-xs text-[#57534E]">
                <span className="font-mono-tabular">{activeInstrument.accessionCode}</span>
                <span aria-hidden="true">·</span>
                <span>{activeInstrument.family} Family</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveInstrument(null)}
                aria-label="Close instrument details"
                className="p-2 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-5 rounded-xl overflow-hidden border border-[#E5DEC9] bg-[#EAE2D3] aspect-[4/3]">
                {activeInstrument.image && !failedImages[activeInstrument.id] ? (
                  <img
                    src={activeInstrument.image}
                    alt={activeInstrument.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <InstrumentSvg variant={activeInstrument.svgVariant} className="w-full h-full" />
                )}
              </div>

              <div className="md:col-span-7 space-y-4">
                <div>
                  <h3
                    id="modal-instrument-title"
                    className="text-2xl font-semibold text-[#1C1917]"
                  >
                    {activeInstrument.name}
                  </h3>
                  <p className="text-sm font-medium text-[#9A6B16]">
                    {activeInstrument.localSubtitle}
                  </p>
                </div>

                <p className="text-sm text-[#1C1917] leading-relaxed">
                  {activeInstrument.description}
                </p>

                {/* Accession Metadata List */}
                <dl className="divide-y divide-[#E5DEC9] border-t border-b border-[#E5DEC9] text-xs">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#57534E] font-medium">Ensemble Role</dt>
                    <dd className="text-[#1C1917] text-right">{activeInstrument.family}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#57534E] font-medium">Materials</dt>
                    <dd className="text-[#1C1917] text-right">{activeInstrument.material}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#57534E] font-medium">Primary Region</dt>
                    <dd className="text-[#1C1917] text-right">{activeInstrument.region}</dd>
                  </div>
                </dl>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                    Performance Technique
                  </h4>
                  <p className="mt-1 text-sm text-[#57534E] leading-relaxed">
                    {activeInstrument.playingTechnique}
                  </p>
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleHearInstrument(activeInstrument)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#9A6B16] hover:bg-[#7D5510] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    Listen to {activeInstrument.name}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
