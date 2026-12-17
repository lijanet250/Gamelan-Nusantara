import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Volume2 } from 'lucide-react';
import { gamelanSynth, getScaleDegrees, LarasType } from '../audio/gamelanSynth';

const POLOS_PATTERN = [0, null, 2, null, 3, null, 4, null];
const SANGSIH_PATTERN = [null, 1, null, 3, null, 4, null, 5];

export const ScalesAndRhythmLab: React.FC = () => {
  // Interactive Scale Explorer state
  const [activeLaras, setActiveLaras] = useState<LarasType>('slendro');
  const [litNoteIdx, setLitNoteIdx] = useState<number | null>(null);
  const [isPlayingScale, setIsPlayingScale] = useState<boolean>(false);

  // Colotomic Gongan Cycle Lab state
  const [cyclePlaying, setCyclePlaying] = useState<boolean>(false);
  const [cycleBeat, setCycleBeat] = useState<number>(-1);
  const [cycleBpm, setCycleBpm] = useState<number>(100);
  const [layers, setLayers] = useState({
    balungan: true,
    kenong: true,
    kempul: true,
    gong: true,
    kendang: true,
  });

  // Kotekan Interlocking Lab state
  const [kotekanMode, setKotekanMode] = useState<'polos' | 'sangsih' | 'combined'>('combined');
  const [kotekanPlaying, setKotekanPlaying] = useState<boolean>(false);
  const [kotekanStep, setKotekanStep] = useState<number>(-1);

  const degrees = useMemo(() => getScaleDegrees(activeLaras), [activeLaras]);
  const cycleBeatRef = useRef<number>(0);
  const kotekanStepRef = useRef<number>(0);

  const strikeScaleDegree = (idx: number) => {
    const deg = degrees[idx];
    if (!deg) return;
    gamelanSynth.strikeBronze('bonang', deg.freq, { keyId: `lab-scale-${idx}` });
    setLitNoteIdx(idx);
    setTimeout(() => {
      setLitNoteIdx((curr) => (curr === idx ? null : curr));
    }, 450);
  };

  const playAscendingScale = () => {
    if (isPlayingScale) return;
    setIsPlayingScale(true);
    degrees.forEach((_, idx) => {
      setTimeout(() => {
        strikeScaleDegree(idx);
        if (idx === degrees.length - 1) {
          setTimeout(() => setIsPlayingScale(false), 450);
        }
      }, idx * 340);
    });
  };

  // 16-beat Gongan Cycle playback
  useEffect(() => {
    if (!cyclePlaying) return;
    const ms = Math.round((60 / cycleBpm / 2) * 1000);
    const balunganMelody = [2, 3, 2, 1, 2, 3, 2, 1, 4, 3, 2, 1, 2, 1, 0, 4];
    const scale = getScaleDegrees('slendro');

    const tick = () => {
      const b = cycleBeatRef.current % 16;
      setCycleBeat(b);

      if (layers.balungan) {
        const deg = scale[balunganMelody[b]];
        gamelanSynth.strikeBronze('saron', deg.freq, {
          keyId: 'cycle-saron',
          autoDampPrevious: true,
          velocity: 0.72,
        });
      }
      if (layers.kenong && (b === 3 || b === 7 || b === 11 || b === 15)) {
        gamelanSynth.strikeBronze('kenong', scale[4].freq, {
          keyId: 'cycle-kenong',
          velocity: 0.85,
        });
      }
      if (layers.kempul && (b === 5 || b === 9 || b === 13)) {
        gamelanSynth.strikeBronze('kempul', scale[2].freq, {
          keyId: 'cycle-kempul',
          velocity: 0.82,
        });
      }
      if (layers.gong && b === 15) {
        gamelanSynth.strikeBronze('gongAgeng', 58, {
          keyId: 'cycle-gong',
          velocity: 1.0,
        });
      }
      if (layers.kendang) {
        if (b % 4 === 0 || b === 15) gamelanSynth.strikeKendang('dhung');
        else if (b % 4 === 1) gamelanSynth.strikeKendang('tak');
        else if (b % 4 === 2) gamelanSynth.strikeKendang('ket');
        else gamelanSynth.strikeKendang('tong');
      }

      cycleBeatRef.current = (b + 1) % 16;
    };

    tick();
    const id = window.setInterval(tick, ms);
    return () => window.clearInterval(id);
  }, [cyclePlaying, cycleBpm, layers]);

  // Kotekan Interlocking playback
  useEffect(() => {
    if (!kotekanPlaying) return;
    const scale = getScaleDegrees('pelog');
    const tick = () => {
      const step = kotekanStepRef.current % 8;
      setKotekanStep(step);
      const pNote = POLOS_PATTERN[step];
      const sNote = SANGSIH_PATTERN[step];

      if ((kotekanMode === 'polos' || kotekanMode === 'combined') && pNote !== null) {
        gamelanSynth.strikeBronze('peking', scale[pNote].freq, {
          keyId: 'kotekan-p',
          velocity: 0.72,
        });
      }
      if ((kotekanMode === 'sangsih' || kotekanMode === 'combined') && sNote !== null) {
        gamelanSynth.strikeBronze('saron', scale[sNote].freq, {
          keyId: 'kotekan-s',
          velocity: 0.78,
        });
      }

      kotekanStepRef.current = (step + 1) % 8;
    };

    tick();
    const id = window.setInterval(tick, 175);
    return () => window.clearInterval(id);
  }, [kotekanPlaying, kotekanMode]);

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section
      id="theory"
      aria-label="Gamelan Scales and Rhythms Lab"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-12"
    >
      {/* Header */}
      <div className="pb-6 border-b border-[#E5DEC9]">
        <p className="text-xs font-medium tracking-wider uppercase text-[#9A6B16]">
          Interactive Music Theory Lab
        </p>
        <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1917] text-balance">
          Scales (Laras) &amp; Cyclic Rhythms
        </h2>
        <p className="mt-1.5 text-sm text-[#57534E] max-w-2xl">
          Unlike Western twelve-tone equal temperament, every gamelan ensemble is tuned as a unique bronze family using two foundational scale systems and circular rhythmic architecture.
        </p>
      </div>

      {/* MODULE 1: Laras Scale Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-xl font-semibold text-[#1C1917]">
            01. Laras Sléndro vs. Laras Pélog
          </h3>
          <p className="text-sm text-[#57534E] leading-relaxed">
            Gamelan music relies on <strong className="text-[#1C1917]">Kepatihan</strong> cipher notation—numbers representing bronze keys rather than fixed piano frequencies. Switch between the two scales below and tap any tone bar to compare their acoustic character.
          </p>

          <div className="flex items-center gap-2 p-1 bg-[#EDE6D8] rounded-xl w-fit">
            <button
              type="button"
              onClick={() => setActiveLaras('slendro')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeLaras === 'slendro'
                  ? 'bg-[#FAF8F4] text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Sléndro (5-Tone)
            </button>
            <button
              type="button"
              onClick={() => setActiveLaras('pelog')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeLaras === 'pelog'
                  ? 'bg-[#FAF8F4] text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Pélog (7-Tone)
            </button>
          </div>

          <div className="rounded-xl bg-[#F2EDE4] border border-[#E5DEC9] p-4 space-y-2 text-xs text-[#57534E] leading-relaxed">
            {activeLaras === 'slendro' ? (
              <>
                <p className="font-semibold text-[#1C1917]">
                  Sléndro — Equidistant Pentatonic Brightness
                </p>
                <p>
                  Divides the octave into five roughly equal intervals (~240 cents each). Often associated with daytime scenes, celebratory energy, and heroic Wayang stories.
                </p>
              </>
            ) : (
              <>
                <p className="font-semibold text-[#1C1917]">
                  Pélog — Asymmetric Heptatonic Expressiveness
                </p>
                <p>
                  Features seven pitches with strongly contrasting narrow (~130 cents) and wide (~280 cents) intervals, evoking solemn, contemplative, or dramatic court moods.
                </p>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={playAscendingScale}
            disabled={isPlayingScale}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#9A6B16] hover:bg-[#7D5510] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            {isPlayingScale ? 'Playing Scale...' : `Play Ascending ${activeLaras === 'slendro' ? 'Sléndro' : 'Pélog'} Scale`}
          </button>
        </div>

        {/* Interactive Pitch Bars */}
        <div className="lg:col-span-7 rounded-2xl bg-[#F2EDE4] border border-[#E5DEC9] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-medium text-[#1C1917]">
              Interactive Pitch Spectrum (Click a tone to sound)
            </span>
            <span className="text-xs font-mono-tabular text-[#57534E]">
              {activeLaras === 'slendro' ? '5 Tones + Octave' : '7 Distinct Tones'}
            </span>
          </div>

          <div className="space-y-2.5">
            {degrees.map((deg, idx) => {
              const isLit = litNoteIdx === idx;
              const barPct = Math.min(100, Math.max(24, ((deg.freq - 220) / 400) * 100));
              return (
                <button
                  key={`${activeLaras}-${deg.cipher}`}
                  type="button"
                  onClick={() => strikeScaleDegree(idx)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-xl border transition-all cursor-pointer text-left ${
                    isLit
                      ? 'bg-[#9A6B16] text-white border-[#78520E]'
                      : 'bg-[#FAF8F4] hover:bg-[#EAE2D3] text-[#1C1917] border-[#E5DEC9]'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center font-mono-tabular text-sm font-bold shrink-0 ${
                      isLit
                        ? 'bg-[#FDE68A] text-[#78350F]'
                        : 'bg-[#EFEAE0] text-[#78350F]'
                    }`}
                  >
                    {deg.cipher}
                  </span>
                  <div className="w-28 shrink-0">
                    <span className="block text-xs font-semibold">{deg.name}</span>
                    <span
                      className={`block text-[11px] ${
                        isLit ? 'text-amber-100' : 'text-[#57534E]'
                      }`}
                    >
                      {deg.javaneseName}
                    </span>
                  </div>
                  {/* Frequency Visual Bar */}
                  <div className="flex-1 h-3 rounded-full bg-[#E5DEC9]/60 overflow-hidden hidden sm:block">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isLit ? 'bg-[#FDE68A]' : 'bg-[#B4822C]'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <div className="text-right shrink-0 w-24 font-mono-tabular text-xs">
                    <span className="block font-medium">{deg.freq.toFixed(1)} Hz</span>
                    <span
                      className={`block text-[11px] ${
                        isLit ? 'text-amber-100' : 'text-[#57534E]'
                      }`}
                    >
                      +{deg.centsFromRoot}¢
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* MODULE 2: Circular Gongan Cycle & Layer Mixer */}
      <div className="pt-8 border-t border-[#E5DEC9] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Radial 16-Beat Mandala Visualizer */}
        <div className="lg:col-span-6 rounded-2xl bg-[#F2EDE4] border border-[#E5DEC9] p-6 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-2">
            <h3 className="text-base font-semibold text-[#1C1917]">
              16-Beat Gongan Colotomic Cycle
            </h3>
            <span className="text-xs font-mono-tabular text-[#57534E]">
              {cycleBeat >= 0 ? `Beat ${cycleBeat + 1} / 16` : 'Ready'}
            </span>
          </div>

          <svg
            viewBox="0 0 320 320"
            className="w-full max-w-[320px] h-auto my-2"
            role="img"
            aria-label="Circular 16-beat Gongan colotomic structure"
          >
            {/* Outer reference ring */}
            <circle cx="160" cy="160" r="118" fill="none" stroke="#D6CEBE" strokeWidth="2" />
            <circle cx="160" cy="160" r="76" fill="none" stroke="#E5DEC9" strokeWidth="1.5" strokeDasharray="4 4" />

            {/* Center label */}
            <text
              x="160"
              y="154"
              textAnchor="middle"
              className="fill-[#1C1917] text-sm font-semibold"
              style={{ fontFamily: 'Fraunces, serif' }}
            >
              Gongan
            </text>
            <text
              x="160"
              y="174"
              textAnchor="middle"
              className="fill-[#57534E] text-[11px]"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}
            >
              {cycleBeat === 15
                ? 'GONG AGENG'
                : cycleBeat === 3 || cycleBeat === 7 || cycleBeat === 11
                  ? 'KENONG'
                  : cycleBeat === 5 || cycleBeat === 9 || cycleBeat === 13
                    ? 'KEMPUL'
                    : cycleBeat >= 0
                      ? `Beat ${cycleBeat + 1}`
                      : '4 Gatras'}
            </text>

            {/* 16 Radial Nodes (Beat 16 at 12 o'clock top) */}
            {Array.from({ length: 16 }).map((_, idx) => {
              const angle = ((idx + 1) / 16) * Math.PI * 2 - Math.PI / 2;
              const x = 160 + Math.cos(angle) * 118;
              const y = 160 + Math.sin(angle) * 118;
              const isActive = cycleBeat === idx;
              const isGong = idx === 15;
              const isKenong = idx === 3 || idx === 7 || idx === 11;
              const isKempul = idx === 5 || idx === 9 || idx === 13;

              let fill = '#FAF8F4';
              let stroke = '#C9BC9F';
              let textFill = '#57534E';
              let r = 13;

              if (isGong) {
                r = 18;
                fill = isActive ? '#9A6B16' : '#E7D7B8';
                stroke = '#784E0E';
                textFill = isActive ? '#FFFFFF' : '#78350F';
              } else if (isKenong) {
                r = 15;
                fill = isActive ? '#1E3A5F' : '#E4E9EF';
                stroke = '#1E3A5F';
                textFill = isActive ? '#FFFFFF' : '#1E3A5F';
              } else if (isKempul) {
                r = 14;
                fill = isActive ? '#B45309' : '#F3E3CD';
                stroke = '#B45309';
                textFill = isActive ? '#FFFFFF' : '#92400E';
              } else if (isActive) {
                fill = '#1C1917';
                stroke = '#1C1917';
                textFill = '#FFFFFF';
              }

              return (
                <g key={idx}>
                  <circle cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth="2" />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fill={textFill}
                    fontSize="10"
                    fontWeight="600"
                    style={{ fontFamily: 'JetBrains Mono, monospace' }}
                  >
                    {idx + 1}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#57534E] mt-1">
            <span>Beat 16: Gong Ageng</span>
            <span>·</span>
            <span>Beats 4, 8, 12, 16: Kenong</span>
            <span>·</span>
            <span>Beats 6, 10, 14: Kempul</span>
          </div>
        </div>

        {/* Layer Controls */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <h3 className="text-xl font-semibold text-[#1C1917]">
              02. Colotomic Architecture &amp; Layer Mixer
            </h3>
            <p className="mt-1.5 text-sm text-[#57534E] leading-relaxed">
              Instead of Western barlines starting on beat 1, gamelan cycles move <em>toward</em> beat 16—the arrival of the Gong Ageng. Toggle individual instrument layers below while playing the cycle to hear how each punctuation voice frames the melody.
            </p>
          </div>

          <div className="space-y-2">
            {(
              [
                {
                  key: 'balungan',
                  label: 'Balungan (Saron Core Melody)',
                  note: 'Plays steady beats 1–16',
                },
                {
                  key: 'kenong',
                  label: 'Kenong Kettles',
                  note: 'Accents every 4-beat Gatra (4, 8, 12, 16)',
                },
                {
                  key: 'kempul',
                  label: 'Kempul Hanging Gongs',
                  note: 'Interlocking responses on beats 6, 10, 14',
                },
                {
                  key: 'gong',
                  label: 'Gong Ageng Anchor',
                  note: 'Deep resonance marking beat 16 completion',
                },
                {
                  key: 'kendang',
                  label: 'Kendang Drum',
                  note: 'Steers groove and Irama pulse',
                },
              ] as const
            ).map((item) => {
              const active = layers[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleLayer(item.key)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FAF8F4] border-[#9A6B16] text-[#1C1917]'
                      : 'bg-[#F2EDE4] border-[#E5DEC9] text-[#57534E]'
                  }`}
                >
                  <div>
                    <span className="block text-xs font-semibold">{item.label}</span>
                    <span className="block text-[11px] text-[#57534E]">{item.note}</span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap ${
                      active
                        ? 'bg-[#9A6B16] text-white'
                        : 'bg-[#E7E0D3] text-[#57534E]'
                    }`}
                  >
                    {active ? 'Active' : 'Muted'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => {
                if (cyclePlaying) {
                  setCyclePlaying(false);
                  setCycleBeat(-1);
                  cycleBeatRef.current = 0;
                  gamelanSynth.dampAll();
                } else {
                  setKotekanPlaying(false);
                  setCyclePlaying(true);
                }
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#9A6B16] hover:bg-[#7D5510] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {cyclePlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {cyclePlaying ? 'Stop Cycle' : 'Play Gongan Cycle'}
            </button>

            <div className="flex-1 min-w-[180px]">
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="cycle-bpm" className="font-medium text-[#1C1917]">
                  Cycle Tempo (Irama)
                </label>
                <span className="font-mono-tabular text-[#57534E]">{cycleBpm} BPM</span>
              </div>
              <input
                id="cycle-bpm"
                type="range"
                min={64}
                max={148}
                value={cycleBpm}
                onChange={(e) => setCycleBpm(Number(e.target.value))}
                className="w-full accent-[#9A6B16] cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* MODULE 3: Balinese Kotekan Interlocking Explorer */}
      <div className="pt-8 border-t border-[#E5DEC9] rounded-2xl bg-[#F2EDE4] border p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-[#1C1917]">
              03. Balinese Kotekan: Interlocking Polos &amp; Sangsih
            </h3>
            <p className="mt-1 text-sm text-[#57534E] max-w-2xl">
              Two players split a rapid melodic line between on-beat <strong className="text-[#1C1917]">Polos</strong> strokes and syncopated <strong className="text-[#1C1917]">Sangsih</strong> strokes—interlocking like gears to achieve lightning speed.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#E7E0D3] rounded-xl shrink-0">
            {(
              [
                { id: 'polos', label: 'Polos Only' },
                { id: 'sangsih', label: 'Sangsih Only' },
                { id: 'combined', label: 'Combined Kotekan' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setKotekanMode(mode.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  kotekanMode === mode.id
                    ? 'bg-[#FAF8F4] text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* 8-Step Interlocking Pattern Grid */}
        <div className="overflow-x-auto">
          <div className="min-w-[540px] space-y-2">
            {/* Polos Row */}
            <div className="grid grid-cols-9 gap-2 items-center">
              <span className="text-xs font-semibold text-[#9A6B16]">Polos (Beat)</span>
              {POLOS_PATTERN.map((note, idx) => {
                const isLit =
                  kotekanStep === idx &&
                  note !== null &&
                  (kotekanMode === 'polos' || kotekanMode === 'combined');
                return (
                  <div
                    key={idx}
                    className={`h-11 rounded-lg border flex items-center justify-center font-mono-tabular text-sm font-semibold transition-colors ${
                      isLit
                        ? 'bg-[#9A6B16] text-white border-[#78520E]'
                        : note !== null
                          ? 'bg-[#FAF8F4] text-[#1C1917] border-[#D6CEBE]'
                          : 'bg-[#EAE2D3]/60 text-[#A8A29E] border-transparent'
                    }`}
                  >
                    {note !== null ? `P${note + 1}` : '·'}
                  </div>
                );
              })}
            </div>

            {/* Sangsih Row */}
            <div className="grid grid-cols-9 gap-2 items-center">
              <span className="text-xs font-semibold text-[#1E3A5F]">Sangsih (Off)</span>
              {SANGSIH_PATTERN.map((note, idx) => {
                const isLit =
                  kotekanStep === idx &&
                  note !== null &&
                  (kotekanMode === 'sangsih' || kotekanMode === 'combined');
                return (
                  <div
                    key={idx}
                    className={`h-11 rounded-lg border flex items-center justify-center font-mono-tabular text-sm font-semibold transition-colors ${
                      isLit
                        ? 'bg-[#1E3A5F] text-white border-[#172B47]'
                        : note !== null
                          ? 'bg-[#FAF8F4] text-[#1C1917] border-[#D6CEBE]'
                          : 'bg-[#EAE2D3]/60 text-[#A8A29E] border-transparent'
                    }`}
                  >
                    {note !== null ? `P${note + 1}` : '·'}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (kotekanPlaying) {
              setKotekanPlaying(false);
              setKotekanStep(-1);
              kotekanStepRef.current = 0;
            } else {
              setCyclePlaying(false);
              setKotekanPlaying(true);
            }
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E3A5F] hover:bg-[#172B47] text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          {kotekanPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {kotekanPlaying ? 'Stop Kotekan' : 'Hear Interlocking Pattern'}
        </button>
      </div>
    </section>
  );
};
