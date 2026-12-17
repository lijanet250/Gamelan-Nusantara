import React, { useMemo, useRef, useState } from 'react';
import { Pause, Play, X } from 'lucide-react';
import { gamelanSynth, getScaleDegrees } from '../audio/gamelanSynth';
import {
  GALLERY_ITEMS,
  GalleryExhibitionItem,
  REPERTOIRE_PRESETS,
} from '../data/gamelanData';

const CATEGORIES: Array<'All' | GalleryExhibitionItem['category']> = [
  'All',
  'Theatre',
  'Temple & Ritual',
  'Court Heritage',
  'Concert',
];

const ExhibitionPlateSvg: React.FC<{ id: string }> = ({ id }) => {
  if (id === 'sekaten-festival') {
    return (
      <svg viewBox="0 0 400 240" className="w-full h-full" aria-hidden="true">
        <rect width="400" height="240" fill="#EAE2D3" />
        {/* Mosque Courtyard Pendopo Roof */}
        <path d="M50 96 L200 32 L350 96 Z" fill="#4A2E1A" />
        <path d="M78 96 L200 46 L322 96 Z" fill="#6E4427" />
        <line x1="90" y1="96" x2="90" y2="196" stroke="#3D2413" strokeWidth="7" />
        <line x1="310" y1="96" x2="310" y2="196" stroke="#3D2413" strokeWidth="7" />
        {/* Sacred Sekaten Saron & Bedug Drum */}
        <rect x="122" y="146" width="104" height="32" rx="4" fill="#78350F" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={130 + i * 15} y="138" width="11" height="10" rx="1.5" fill="#D4A446" />
        ))}
        <ellipse cx="268" cy="158" rx="22" ry="18" fill="#5A3921" stroke="#3D2413" strokeWidth="2.5" />
        <ellipse cx="250" cy="158" rx="8" ry="16" fill="#E7D7B8" stroke="#3D2413" strokeWidth="2" />
        <line x1="40" y1="196" x2="360" y2="196" stroke="#B4822C" strokeWidth="2" />
      </svg>
    );
  }
  if (id === 'ramayana-sendratari') {
    return (
      <svg viewBox="0 0 400 240" className="w-full h-full" aria-hidden="true">
        <rect width="400" height="240" fill="#1E293B" />
        {/* Moonlit Prambanan Temple Spires */}
        <circle cx="316" cy="58" r="24" fill="#FDE68A" opacity="0.85" />
        <polygon points="200,32 168,186 232,186" fill="#334155" />
        <polygon points="142,68 118,186 166,186" fill="#293548" />
        <polygon points="258,68 234,186 282,186" fill="#293548" />
        {/* Stage Glow */}
        <ellipse cx="200" cy="196" rx="135" ry="16" fill="#B45309" opacity="0.4" />
        <line x1="30" y1="196" x2="370" y2="196" stroke="#D4A446" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 240" className="w-full h-full" aria-hidden="true">
      <rect width="400" height="240" fill="#EFEAE0" />
      {/* Misty Parahyangan Hills & Suling Motif */}
      <path d="M0 175 Q110 120 220 160 T400 148 V240 H0 Z" fill="#D8CEBC" />
      <path d="M0 198 Q140 165 270 190 T400 182 V240 H0 Z" fill="#C4B69E" />
      <g transform="rotate(-12 200 105)">
        <rect x="82" y="96" width="236" height="16" rx="5" fill="#C9A25B" stroke="#785826" strokeWidth="2" />
        {[170, 192, 214, 236, 258, 280].map((cx) => (
          <circle key={cx} cx={cx} cy="104" r="3" fill="#3D2413" />
        ))}
      </g>
    </svg>
  );
};

export const CulturalGallery: React.FC = () => {
  const [category, setCategory] = useState<'All' | GalleryExhibitionItem['category']>('All');
  const [selectedItem, setSelectedItem] = useState<GalleryExhibitionItem | null>(null);
  const [playingItemId, setPlayingItemId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const timerIdsRef = useRef<number[]>([]);

  const filteredItems = useMemo(() => {
    if (category === 'All') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === category);
  }, [category]);

  const stopPreview = () => {
    timerIdsRef.current.forEach((id) => window.clearTimeout(id));
    timerIdsRef.current = [];
    setPlayingItemId(null);
    gamelanSynth.dampAll();
  };

  const toggleSoundPreview = (item: GalleryExhibitionItem) => {
    if (playingItemId === item.id) {
      stopPreview();
      return;
    }

    stopPreview();
    setPlayingItemId(item.id);
    const preset =
      REPERTOIRE_PRESETS.find((p) => p.id === item.presetId) || REPERTOIRE_PRESETS[0];
    const scale = getScaleDegrees(preset.laras);
    const stepMs = Math.round((60 / preset.bpm / 2) * 1000);

    preset.steps.slice(0, 8).forEach((step, idx) => {
      const tid = window.setTimeout(() => {
        if (step.degreeIdx !== null) {
          const deg = scale[step.degreeIdx] ?? scale[0];
          gamelanSynth.strikeBronze('saron', deg.freq, {
            keyId: 'gallery-saron',
            autoDampPrevious: true,
            velocity: 0.72,
          });
        }
        if (step.kenong) {
          gamelanSynth.strikeBronze('kenong', scale[3].freq, { velocity: 0.7 });
        }
        if (step.kendang) {
          gamelanSynth.strikeKendang(step.kendang);
        }
        if (idx === 7) {
          gamelanSynth.strikeBronze('gongAgeng', 58, { velocity: 0.8 });
          const endTid = window.setTimeout(() => {
            setPlayingItemId((curr) => (curr === item.id ? null : curr));
          }, 900);
          timerIdsRef.current.push(endTid);
        }
      }, idx * stepMs);
      timerIdsRef.current.push(tid);
    });
  };

  return (
    <section
      id="gallery"
      aria-label="Cultural Performance Gallery"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10"
    >
      {/* Header & Category Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#E5DEC9]">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[#9A6B16]">
            Cultural Performance Archive
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1917] text-balance">
            Gamelan in Ritual, Theatre &amp; Community
          </h2>
          <p className="mt-1.5 text-sm text-[#57534E] max-w-2xl">
            From all-night Javanese Wayang shadow plays to sun-drenched Balinese temple ceremonies, explore how gamelan lives inside Indonesian society.
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-[#EDE6D8] rounded-xl shrink-0"
          role="tablist"
          aria-label="Filter gallery by performance context"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-[#FAF8F4] text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Exhibition Grid */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => {
          const isPhoto = Boolean(item.image) && !failedImages[item.id];
          const isPlaying = playingItemId === item.id;

          return (
            <article
              key={item.id}
              className="rounded-2xl bg-[#F2EDE4] border border-[#E5DEC9] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] w-full bg-[#EAE2D3] overflow-hidden border-b border-[#E5DEC9]">
                  {isPhoto ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ExhibitionPlateSvg id={item.id} />
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-[#57534E]">
                    <span className="font-medium text-[#9A6B16]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{item.location}</span>
                  </div>

                  <h3 className="mt-2 text-xl font-semibold text-[#1C1917] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#78350F] font-medium">
                    {item.tradition}
                  </p>
                  <p className="mt-2.5 text-sm text-[#57534E] leading-relaxed">
                    {item.story}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-[#E5DEC9]/80 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleSoundPreview(item)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    isPlaying
                      ? 'bg-[#9A6B16] text-white border-[#78520E]'
                      : 'bg-[#FAF8F4] hover:bg-[#EAE2D3] text-[#1C1917] border-[#D6CEBE]'
                  }`}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying ? 'Stop Audio' : 'Hear Context'}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="text-xs font-semibold text-[#1E3A5F] hover:text-[#9A6B16] underline-offset-4 hover:underline cursor-pointer whitespace-nowrap py-2"
                >
                  Read Monograph
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Exhibition Lightbox Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-modal-title"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FAF8F4] border border-[#D6CEBE] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DEC9]">
              <div className="flex items-center gap-2 text-xs text-[#57534E]">
                <span className="font-medium text-[#9A6B16]">{selectedItem.category}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedItem.location}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close exhibition monograph"
                className="p-2 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EDE4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="aspect-[16/9] w-full rounded-xl overflow-hidden border border-[#E5DEC9] bg-[#EAE2D3]">
                {selectedItem.image && !failedImages[selectedItem.id] ? (
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ExhibitionPlateSvg id={selectedItem.id} />
                )}
              </div>

              <p className="text-xs italic text-[#57534E]">{selectedItem.caption}</p>

              <div>
                <h3
                  id="gallery-modal-title"
                  className="text-2xl font-semibold text-[#1C1917]"
                >
                  {selectedItem.title}
                </h3>
                <p className="text-sm font-medium text-[#9A6B16] mt-0.5">
                  {selectedItem.tradition}
                </p>
              </div>

              <p className="text-sm sm:text-base text-[#1C1917] leading-relaxed">
                {selectedItem.story}
              </p>

              <div className="pt-4 border-t border-[#E5DEC9]">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                  Cultural Significance
                </h4>
                <p className="mt-1.5 text-sm text-[#57534E] leading-relaxed">
                  {selectedItem.culturalSignificance}
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => toggleSoundPreview(selectedItem)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#9A6B16] hover:bg-[#7D5510] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {playingItemId === selectedItem.id ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  {playingItemId === selectedItem.id
                    ? 'Stop Sound Preview'
                    : selectedItem.soundCueLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
