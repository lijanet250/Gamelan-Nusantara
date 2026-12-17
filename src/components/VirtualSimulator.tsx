import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Circle, Square, Volume2, VolumeX } from 'lucide-react';
import {
  gamelanSynth,
  GamelanVoice,
  getScaleDegrees,
  KendangStroke,
  LarasType,
} from '../audio/gamelanSynth';
import { REPERTOIRE_PRESETS, RepertoirePreset } from '../data/gamelanData';

interface RecordedEvent {
  beat: number;
  kind: 'bronze' | 'kendang';
  voice?: GamelanVoice;
  degreeIdx?: number;
  freq?: number;
  stroke?: KendangStroke;
}

const KEY_TO_DEGREE = ['1', '2', '3', '4', '5', '6', '7'];
const BONANG_KEYS = ['q', 'w', 'e', 'r', 't', 'y', 'u'];

export const VirtualSimulator: React.FC = () => {
  const [laras, setLaras] = useState<LarasType>('slendro');
  const [saronMode, setSaronMode] = useState<'demung' | 'saron' | 'peking'>('saron');
  const [ombak, setOmbak] = useState<boolean>(true);
  const [autoDamp, setAutoDamp] = useState<boolean>(true);
  const [volume, setVolume] = useState<number>(82);
  const [activeNoteLabel, setActiveNoteLabel] = useState<string>('Ready — Strike any bronze key, gong, or drum');

  // Visual strike animation keys: map from element ID -> timestamp
  const [litKeys, setLitKeys] = useState<Record<string, number>>({});

  // Repertoire sequencer state
  const [selectedPresetId, setSelectedPresetId] = useState<string>(REPERTOIRE_PRESETS[0].id);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [bpm, setBpm] = useState<number>(REPERTOIRE_PRESETS[0].bpm);
  const [currentBeat, setCurrentBeat] = useState<number>(-1);

  // User loop recording state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordedEvents, setRecordedEvents] = useState<RecordedEvent[]>([]);
  const [playUserLoop, setPlayUserLoop] = useState<boolean>(false);

  const degrees = useMemo(() => getScaleDegrees(laras), [laras]);
  const activePreset: RepertoirePreset = useMemo(
    () => REPERTOIRE_PRESETS.find((p) => p.id === selectedPresetId) || REPERTOIRE_PRESETS[0],
    [selectedPresetId]
  );

  const beatRef = useRef<number>(0);
  const isRecordingRef = useRef<boolean>(false);
  isRecordingRef.current = isRecording;

  const flashKey = useCallback((id: string) => {
    const now = Date.now();
    setLitKeys((prev) => ({ ...prev, [id]: now }));
    setTimeout(() => {
      setLitKeys((prev) => {
        if (prev[id] !== now) return prev;
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    }, 420);
  }, []);

  const handleOmbakChange = (enabled: boolean) => {
    setOmbak(enabled);
    gamelanSynth.setOmbak(enabled);
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    gamelanSynth.setMasterVolume(nextVol / 100);
  };

  const triggerBronze = useCallback(
    (
      voice: GamelanVoice,
      degreeIdx: number | null,
      customFreq?: number,
      visualId?: string,
      labelOverride?: string
    ) => {
      const deg = degreeIdx !== null ? degrees[degreeIdx] ?? degrees[0] : null;
      const freq = customFreq ?? deg?.freq ?? 264;
      const keyGroup = voice === 'demung' || voice === 'saron' || voice === 'peking' ? 'saron-bench' : `${voice}-${degreeIdx ?? 'main'}`;

      gamelanSynth.strikeBronze(voice, freq, {
        keyId: keyGroup,
        autoDampPrevious:
          autoDamp && (voice === 'demung' || voice === 'saron' || voice === 'peking'),
      });

      const id = visualId ?? `${voice}-${degreeIdx ?? '0'}`;
      flashKey(id);

      const voiceLabel =
        voice === 'gongAgeng'
          ? 'Gong Ageng'
          : voice === 'demung'
            ? 'Saron Demung'
            : voice === 'peking'
              ? 'Saron Peking'
              : voice.charAt(0).toUpperCase() + voice.slice(1);

      if (labelOverride) {
        setActiveNoteLabel(labelOverride);
      } else if (deg) {
        setActiveNoteLabel(
          `${voiceLabel} · Tone ${deg.cipher} (${deg.name}) · ${Math.round(freq)} Hz`
        );
      } else {
        setActiveNoteLabel(`${voiceLabel} · ${Math.round(freq)} Hz`);
      }

      if (isRecordingRef.current) {
        const recordBeat = beatRef.current % 16;
        setRecordedEvents((prev) => [
          ...prev,
          {
            beat: recordBeat,
            kind: 'bronze',
            voice,
            degreeIdx: degreeIdx ?? undefined,
            freq,
          },
        ]);
      }
    },
    [autoDamp, degrees, flashKey]
  );

  const triggerKendang = useCallback(
    (stroke: KendangStroke) => {
      gamelanSynth.strikeKendang(stroke);
      flashKey(`kendang-${stroke}`);
      setActiveNoteLabel(`Kendang · "${stroke.toUpperCase()}" stroke`);

      if (isRecordingRef.current) {
        const recordBeat = beatRef.current % 16;
        setRecordedEvents((prev) => [
          ...prev,
          {
            beat: recordBeat,
            kind: 'kendang',
            stroke,
          },
        ]);
      }
    },
    [flashKey]
  );

  const selectPreset = (preset: RepertoirePreset) => {
    setSelectedPresetId(preset.id);
    setLaras(preset.laras);
    setBpm(preset.bpm);
    setPlayUserLoop(false);
    setIsRecording(false);
    setCurrentBeat(-1);
    beatRef.current = 0;
  };

  // Sequencer Playback Loop
  useEffect(() => {
    if (!isPlaying && !isRecording) {
      return;
    }

    const intervalMs = Math.round((60 / bpm / 2) * 1000); // Eighth-note Gamelan pulse
    const runBeat = () => {
      const beat = beatRef.current % 16;
      setCurrentBeat(beat);

      if (isPlaying) {
        if (playUserLoop) {
          const events = recordedEvents.filter((e) => e.beat === beat);
          events.forEach((ev) => {
            if (ev.kind === 'bronze' && ev.voice) {
              const targetDeg =
                ev.degreeIdx !== undefined ? degrees[ev.degreeIdx] : undefined;
              const freq = targetDeg?.freq ?? ev.freq ?? 264;
              gamelanSynth.strikeBronze(ev.voice, freq, {
                keyId: `${ev.voice}-${ev.degreeIdx ?? 'loop'}`,
                autoDampPrevious:
                  autoDamp &&
                  (ev.voice === 'demung' || ev.voice === 'saron' || ev.voice === 'peking'),
              });
              flashKey(`${ev.voice}-${ev.degreeIdx ?? '0'}`);
            } else if (ev.kind === 'kendang' && ev.stroke) {
              gamelanSynth.strikeKendang(ev.stroke);
              flashKey(`kendang-${ev.stroke}`);
            }
          });
        } else {
          const step = activePreset.steps.find((s) => s.beat === beat);
          if (step) {
            if (step.degreeIdx !== null) {
              const deg = degrees[step.degreeIdx] ?? degrees[0];
              gamelanSynth.strikeBronze(saronMode, deg.freq, {
                keyId: 'saron-seq',
                autoDampPrevious: autoDamp,
              });
              flashKey(`${saronMode}-${step.degreeIdx}`);

              // Subtle Bonang elaboration on alternating beats
              if (beat % 2 === 0) {
                gamelanSynth.strikeBronze('bonang', deg.freq, {
                  keyId: `bonang-seq-${step.degreeIdx}`,
                  velocity: 0.45,
                });
                flashKey(`bonang-${step.degreeIdx}`);
              }
            }

            if (step.kenong) {
              const kenongFreq = degrees[step.degreeIdx ?? 4]?.freq ?? 400;
              gamelanSynth.strikeBronze('kenong', kenongFreq, {
                keyId: 'kenong-seq',
                velocity: 0.72,
              });
              flashKey('kenong-1');
            }
            if (step.kempul) {
              const kempulFreq = degrees[step.degreeIdx ?? 2]?.freq ?? 348;
              gamelanSynth.strikeBronze('kempul', kempulFreq, {
                keyId: 'kempul-seq',
                velocity: 0.68,
              });
              flashKey('kempul-0');
            }
            if (step.gong) {
              gamelanSynth.strikeBronze('gongAgeng', 58, {
                keyId: 'gong-seq',
                velocity: 0.95,
              });
              flashKey('gong-ageng');
            }
            if (step.kendang) {
              gamelanSynth.strikeKendang(step.kendang);
              flashKey(`kendang-${step.kendang}`);
            }
          }
        }
      }

      beatRef.current = (beat + 1) % 16;
    };

    runBeat();
    const timer = window.setInterval(runBeat, intervalMs);
    return () => window.clearInterval(timer);
  }, [
    isPlaying,
    isRecording,
    bpm,
    playUserLoop,
    recordedEvents,
    activePreset,
    degrees,
    saronMode,
    autoDamp,
    flashKey,
  ]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toLowerCase();
      const degIndex = KEY_TO_DEGREE.indexOf(key);
      if (degIndex !== -1 && degIndex < degrees.length) {
        triggerBronze(saronMode, degIndex, undefined, `${saronMode}-${degIndex}`);
        return;
      }

      const bonangIndex = BONANG_KEYS.indexOf(key);
      if (bonangIndex !== -1 && bonangIndex < degrees.length) {
        triggerBronze('bonang', bonangIndex, undefined, `bonang-${bonangIndex}`);
        return;
      }

      if (key === 'a') triggerKendang('dhung');
      else if (key === 's') triggerKendang('tong');
      else if (key === 'd') triggerKendang('ket');
      else if (key === 'f') triggerKendang('tak');
      else if (key === 'g')
        triggerBronze('gongAgeng', null, 58, 'gong-ageng', 'Gong Ageng · Cycle Anchor (58 Hz)');
      else if (key === 'h')
        triggerBronze('kempul', 2, undefined, 'kempul-0', 'Kempul · Suspended Mid Gong');
      else if (key === 'j')
        triggerBronze('kenong', 4, undefined, 'kenong-1', 'Kenong · Phrase Punctuation');
      else if (key === 'escape') {
        gamelanSynth.dampAll();
        setIsPlaying(false);
        setIsRecording(false);
        setActiveNoteLabel('All bronze instruments damped');
      } else if (key === ' ') {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [degrees.length, saronMode, triggerBronze, triggerKendang]);

  const stopAllPlayback = () => {
    setIsPlaying(false);
    setIsRecording(false);
    setCurrentBeat(-1);
    beatRef.current = 0;
    gamelanSynth.dampAll();
  };

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      if (recordedEvents.length > 0) {
        setPlayUserLoop(true);
      }
    } else {
      setIsPlaying(false);
      setRecordedEvents([]);
      setPlayUserLoop(true);
      beatRef.current = 0;
      setIsRecording(true);
    }
  };

  const kenongIndices = [1, 3, 4];
  const kempulIndices = [2, 4];

  return (
    <section
      id="simulator"
      aria-label="Virtual Gamelan Simulator"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-10"
    >
      {/* Header strip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5DEC9]">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[#9A6B16]">
            Interactive Bronze Studio
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1917] text-balance">
            Virtual Gamelan Orchestra
          </h2>
          <p className="mt-1 text-sm text-[#57534E] max-w-2xl">
            Tap or click any gong, bronze bar, or drumhead below—or use your keyboard (<span className="font-mono-tabular text-[#1C1917]">1–7</span> Saron, <span className="font-mono-tabular text-[#1C1917]">Q–U</span> Bonang, <span className="font-mono-tabular text-[#1C1917]">A–F</span> Kendang, <span className="font-mono-tabular text-[#1C1917]">G</span> Gong).
          </p>
        </div>

        {/* Live Acoustic Readout */}
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#F2EDE4] border border-[#E5DEC9] shrink-0">
          <span className="text-xs font-mono-tabular text-[#78350F] truncate max-w-[290px] sm:max-w-[340px]">
            {activeNoteLabel}
          </span>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT ZONE: Interactive Instrument Stage (67% -> 8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* TIER 1: Colotomic Rack (Gong Ageng, Kempul, Kenong) */}
          <div className="rounded-2xl bg-[#F2EDE4] border border-[#E5DEC9] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="text-sm font-semibold text-[#1C1917]">
                01. Colotomic Gongs &amp; Structural Punctuation
              </h3>
              <span className="text-xs text-[#57534E] whitespace-nowrap">
                Keys: G · H · J
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              {/* Gong Ageng */}
              <div className="sm:col-span-4 flex flex-col items-center">
                <button
                  type="button"
                  onClick={() =>
                    triggerBronze(
                      'gongAgeng',
                      null,
                      58,
                      'gong-ageng',
                      'Gong Ageng · Cycle Anchor (58 Hz)'
                    )
                  }
                  aria-label="Strike Gong Ageng"
                  className="group relative w-36 h-36 sm:w-40 sm:h-40 rounded-full flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A6B16] transition-transform duration-150 active:scale-95 cursor-pointer"
                >
                  {/* Carved frame arc */}
                  <span
                    className="absolute inset-0 rounded-full border-4 border-[#5A3921] bg-gradient-to-br from-[#3D2413]/10 to-transparent"
                    aria-hidden="true"
                  />
                  {/* Bronze Gong Disc */}
                  <span
                    className={`relative w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-gradient-to-br from-[#D4A446] via-[#9E6E1E] to-[#5E3E0B] border-2 border-[#784E0E] shadow-md flex items-center justify-center transition-transform duration-150 group-hover:scale-[1.03] ${
                      litKeys['gong-ageng'] ? 'ring-4 ring-[#B45309]/60 scale-[1.02]' : ''
                    }`}
                  >
                    {/* Raised Boss */}
                    <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F3D17A] via-[#C6922E] to-[#784E0E] border border-[#784E0E] flex items-center justify-center text-[11px] font-mono-tabular font-semibold text-[#3D2413]">
                      G
                    </span>
                  </span>
                  {litKeys['gong-ageng'] && (
                    <span
                      className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#B45309] animate-bronze-ripple"
                      aria-hidden="true"
                    />
                  )}
                </button>
                <span className="mt-2 text-xs font-medium text-[#1C1917]">Gong Ageng</span>
                <span className="text-[11px] text-[#57534E]">Beat 16 · Deepest Boom</span>
              </div>

              {/* Kempul & Kenong */}
              <div className="sm:col-span-8 grid grid-cols-1 gap-4">
                {/* Kempul Row */}
                <div className="rounded-xl bg-[#FAF8F4] border border-[#E5DEC9] p-3">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-medium text-[#1C1917]">
                      Kempul Hanging Gongs
                    </span>
                    <span className="text-[11px] text-[#57534E]">Off-beat response</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {kempulIndices.map((degIdx, i) => {
                      const deg = degrees[degIdx] ?? degrees[0];
                      const id = `kempul-${i}`;
                      const isLit = Boolean(litKeys[id]);
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() =>
                            triggerBronze('kempul', degIdx, deg.freq, id)
                          }
                          className={`relative flex items-center justify-between px-3.5 py-2.5 rounded-lg border transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9A6B16] active:scale-[0.98] ${
                            isLit
                              ? 'bg-[#B45309] text-white border-[#92400E]'
                              : 'bg-[#F2EDE4] hover:bg-[#EAE2D3] text-[#1C1917] border-[#D6CEBE]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-mono-tabular font-semibold ${
                                isLit
                                  ? 'bg-[#FDE68A] text-[#78350F] border-[#F59E0B]'
                                  : 'bg-gradient-to-br from-[#DFB154] to-[#98681B] text-[#2D1A0E] border-[#784E0E]'
                              }`}
                            >
                              {deg.cipher}
                            </span>
                            <span className="text-xs font-medium whitespace-nowrap">
                              Kempul {deg.name}
                            </span>
                          </div>
                          {i === 0 && (
                            <span
                              className={`text-[11px] font-mono-tabular ${
                                isLit ? 'text-amber-100' : 'text-[#57534E]'
                              }`}
                            >
                              H
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Kenong Row */}
                <div className="rounded-xl bg-[#FAF8F4] border border-[#E5DEC9] p-3">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-medium text-[#1C1917]">
                      Kenong Horizontal Kettles
                    </span>
                    <span className="text-[11px] text-[#57534E]">4-Beat Phrase Markers</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {kenongIndices.map((degIdx, i) => {
                      const deg = degrees[degIdx] ?? degrees[0];
                      const id = `kenong-${i}`;
                      const isLit = Boolean(litKeys[id]);
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() =>
                            triggerBronze('kenong', degIdx, deg.freq, id)
                          }
                          className={`relative flex flex-col items-center justify-center py-2.5 px-2 rounded-lg border transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9A6B16] active:scale-[0.97] ${
                            isLit
                              ? 'bg-[#B45309] text-white border-[#92400E]'
                              : 'bg-[#F2EDE4] hover:bg-[#EAE2D3] text-[#1C1917] border-[#D6CEBE]'
                          }`}
                        >
                          <span
                            className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-mono-tabular font-semibold ${
                              isLit
                                ? 'bg-[#FDE68A] text-[#78350F] border-[#F59E0B]'
                                : 'bg-gradient-to-br from-[#E4B85D] to-[#9E6E1E] text-[#2D1A0E] border-[#784E0E]'
                            }`}
                          >
                            {deg.cipher}
                          </span>
                          <span className="mt-1.5 text-xs font-medium whitespace-nowrap">
                            {deg.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* TIER 2: Bonang Barung Kettle Gongs */}
          <div className="rounded-2xl bg-[#F2EDE4] border border-[#E5DEC9] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h3 className="text-sm font-semibold text-[#1C1917]">
                02. Bonang Barung Kettle Chimes
              </h3>
              <span className="text-xs text-[#57534E] font-mono-tabular">
                Keys: Q · W · E · R · T · Y · U
              </span>
            </div>

            <div className="rounded-xl bg-[#4A2E1A] p-3 sm:p-4 border border-[#321E10]">
              <div className="grid grid-cols-7 gap-2 sm:gap-3">
                {degrees.map((deg, idx) => {
                  const id = `bonang-${idx}`;
                  const isLit = Boolean(litKeys[id]);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => triggerBronze('bonang', idx, deg.freq, id)}
                      className="group relative flex flex-col items-center justify-center py-2.5 px-1 rounded-lg transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#F59E0B] cursor-pointer"
                      aria-label={`Bonang tone ${deg.cipher} ${deg.name}`}
                    >
                      <span
                        className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 flex items-center justify-center transition-all duration-150 ${
                          isLit
                            ? 'bg-gradient-to-br from-[#FDE68A] via-[#F59E0B] to-[#B45309] border-[#FFFBEB] scale-105 shadow-lg'
                            : 'bg-gradient-to-br from-[#E2B456] via-[#AD7A24] to-[#6E490D] border-[#8A5C14] group-hover:brightness-110'
                        }`}
                      >
                        <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-gradient-to-br from-[#FCE59E] to-[#B68125] border border-[#784E0E]/60 flex items-center justify-center text-[10px] font-mono-tabular font-bold text-[#321E10]">
                          {deg.cipher}
                        </span>
                      </span>
                      <span className="mt-1.5 text-[11px] font-mono-tabular text-[#E7DFD1] uppercase">
                        {BONANG_KEYS[idx]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* TIER 3: Saron Family Metallophone + Kendang Drum */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Saron Bench */}
            <div className="md:col-span-8 rounded-2xl bg-[#F2EDE4] border border-[#E5DEC9] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h3 className="text-sm font-semibold text-[#1C1917]">
                  03. Saron Balungan Metallophone
                </h3>

                {/* Saron Register Selector */}
                <div className="flex items-center gap-1 p-1 bg-[#E7E0D3] rounded-lg">
                  {(
                    [
                      { id: 'demung', label: 'Demung' },
                      { id: 'saron', label: 'Barung' },
                      { id: 'peking', label: 'Peking' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSaronMode(opt.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        saronMode === opt.id
                          ? 'bg-[#FAF8F4] text-[#1C1917] shadow-xs'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Carved Teakwood Trough */}
              <div className="rounded-xl bg-[#4A2E1A] p-3 sm:p-4 border border-[#321E10]">
                <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5 items-end">
                  {degrees.map((deg, idx) => {
                    const id = `${saronMode}-${idx}`;
                    const isLit = Boolean(litKeys[id]);
                    // Graduated bar height visual
                    const heightClass = [
                      'h-36',
                      'h-34',
                      'h-32',
                      'h-30',
                      'h-28',
                      'h-26',
                      'h-24',
                    ][idx];

                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => triggerBronze(saronMode, idx, deg.freq, id)}
                        aria-label={`${saronMode} key ${deg.cipher} ${deg.name}`}
                        className={`group relative ${heightClass} rounded-lg border-2 flex flex-col items-center justify-between py-2.5 px-1 transition-all duration-150 active:translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F59E0B] ${
                          isLit
                            ? 'bg-gradient-to-b from-[#FDE68A] via-[#F59E0B] to-[#B45309] border-[#FFFBEB] text-[#2D1A0E] -translate-y-0.5 shadow-lg'
                            : 'bg-gradient-to-b from-[#E5BA60] via-[#BC892D] to-[#875C14] border-[#6B4710] text-[#2D1A0E] hover:brightness-105'
                        }`}
                      >
                        {/* Mounting pins */}
                        <span className="w-1.5 h-1.5 rounded-full bg-[#321E10]" aria-hidden="true" />
                        <div className="text-center">
                          <span className="block text-base sm:text-lg font-mono-tabular font-bold leading-none">
                            {deg.cipher}
                          </span>
                          <span className="mt-1 hidden sm:block text-[10px] font-medium opacity-85 truncate max-w-[54px]">
                            {deg.name}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono-tabular px-1.5 py-0.5 rounded bg-[#321E10]/20">
                          {idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="mt-2.5 text-xs text-[#57534E]">
                Active register: <span className="font-medium text-[#1C1917]">{saronMode === 'demung' ? 'Saron Demung (Low Octave)' : saronMode === 'saron' ? 'Saron Barung (Core Melody)' : 'Saron Peking (High Octave)'}</span> · Press keys <span className="font-mono-tabular text-[#1C1917]">1–7</span>
              </p>
            </div>

            {/* Kendang Drum Pad */}
            <div className="md:col-span-4 rounded-2xl bg-[#F2EDE4] border border-[#E5DEC9] p-4 sm:p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-semibold text-[#1C1917]">
                    04. Kendang Drum
                  </h3>
                  <span className="text-xs font-mono-tabular text-[#57534E]">A · S · D · F</span>
                </div>
                <p className="text-xs text-[#57534E] mb-3">
                  Four palm &amp; finger strokes used to direct ensemble tempo.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    { stroke: 'dhung', label: 'Dhung', desc: 'Deep Bass', keyHint: 'A' },
                    { stroke: 'tong', label: 'Tong', desc: 'Open Mid', keyHint: 'S' },
                    { stroke: 'ket', label: 'Ket', desc: 'Muted Palm', keyHint: 'D' },
                    { stroke: 'tak', label: 'Tak', desc: 'Rim Slap', keyHint: 'F' },
                  ] as const
                ).map((pad) => {
                  const isLit = Boolean(litKeys[`kendang-${pad.stroke}`]);
                  return (
                    <button
                      key={pad.stroke}
                      type="button"
                      onClick={() => triggerKendang(pad.stroke)}
                      className={`p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer active:scale-95 focus-visible:outline-2 focus-visible:outline-[#9A6B16] ${
                        isLit
                          ? 'bg-[#1E3A5F] text-white border-[#172B47]'
                          : 'bg-[#FAF8F4] hover:bg-[#EAE2D3] text-[#1C1917] border-[#D6CEBE]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">{pad.label}</span>
                        <span
                          className={`text-[11px] font-mono-tabular ${
                            isLit ? 'text-slate-200' : 'text-[#57534E]'
                          }`}
                        >
                          {pad.keyHint}
                        </span>
                      </div>
                      <span
                        className={`block mt-0.5 text-[11px] ${
                          isLit ? 'text-slate-200' : 'text-[#57534E]'
                        }`}
                      >
                        {pad.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT ZONE: Controls, Scale & Ensemble Sequencer (33% -> 4 cols) */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Tuning & Acoustics Card */}
          <div className="rounded-2xl bg-[#F2EDE4] border border-[#E5DEC9] p-5 space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-[#1C1917] mb-2">
                Scale Tuning (Laras)
              </h3>
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#E7E0D3] rounded-xl">
                <button
                  type="button"
                  onClick={() => setLaras('slendro')}
                  className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    laras === 'slendro'
                      ? 'bg-[#FAF8F4] text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Sléndro (5-Tone)
                </button>
                <button
                  type="button"
                  onClick={() => setLaras('pelog')}
                  className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    laras === 'pelog'
                      ? 'bg-[#FAF8F4] text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Pélog (7-Tone)
                </button>
              </div>
              <p className="mt-2 text-xs text-[#57534E] leading-relaxed">
                {laras === 'slendro'
                  ? 'Bright, balanced 5-tone tuning (1 2 3 5 6) evoking heroic or joyful moods.'
                  : 'Expressive 7-tone tuning (1 2 3 4 5 6 7) with contrasting narrow and wide steps.'}
              </p>
            </div>

            {/* Acoustic Toggles */}
            <div className="pt-4 border-t border-[#E5DEC9] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="block text-xs font-medium text-[#1C1917]">
                    Ombak Resonance
                  </span>
                  <span className="block text-[11px] text-[#57534E]">
                    Paired-tuning shimmer wave
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={ombak}
                  onClick={() => handleOmbakChange(!ombak)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    ombak
                      ? 'bg-[#9A6B16] text-white border-[#78520E]'
                      : 'bg-[#FAF8F4] text-[#57534E] border-[#D6CEBE]'
                  }`}
                >
                  {ombak ? 'On' : 'Off'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="block text-xs font-medium text-[#1C1917]">
                    Auto-Damp (Pathet)
                  </span>
                  <span className="block text-[11px] text-[#57534E]">
                    Mute prior Saron bar on strike
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoDamp}
                  onClick={() => setAutoDamp(!autoDamp)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    autoDamp
                      ? 'bg-[#9A6B16] text-white border-[#78520E]'
                      : 'bg-[#FAF8F4] text-[#57534E] border-[#D6CEBE]'
                  }`}
                >
                  {autoDamp ? 'On' : 'Off'}
                </button>
              </div>

              {/* Master Volume */}
              <div className="pt-1">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="sim-volume" className="font-medium text-[#1C1917] flex items-center gap-1.5">
                    {volume === 0 ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    Master Volume
                  </label>
                  <span className="font-mono-tabular text-[#57534E]">{volume}%</span>
                </div>
                <input
                  id="sim-volume"
                  type="range"
                  min={0}
                  max={100}
                  value={volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  className="w-full accent-[#9A6B16] cursor-pointer"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  gamelanSynth.dampAll();
                  setActiveNoteLabel('All bronze sustain damped');
                }}
                className="w-full py-2 px-3 rounded-lg border border-[#D6CEBE] bg-[#FAF8F4] hover:bg-[#EAE2D3] text-xs font-medium text-[#1C1917] transition-colors cursor-pointer"
              >
                Damp All Resonance (Esc)
              </button>
            </div>
          </div>

          {/* Traditional Ensemble Repertoire & User Looper */}
          <div className="rounded-2xl bg-[#F2EDE4] border border-[#E5DEC9] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#1C1917]">
                Ensemble Repertoire Player
              </h3>
              <span className="text-xs font-mono-tabular text-[#57534E]">
                {bpm} BPM
              </span>
            </div>

            {/* Preset List */}
            <div className="space-y-2">
              {REPERTOIRE_PRESETS.map((preset) => {
                const isSelected = selectedPresetId === preset.id && !playUserLoop;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => selectPreset(preset)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#FAF8F4] border-[#9A6B16] text-[#1C1917]'
                        : 'bg-[#FAF8F4]/60 border-[#E5DEC9] text-[#57534E] hover:bg-[#FAF8F4] hover:text-[#1C1917]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917] truncate">
                        {preset.title}
                      </span>
                      <span className="text-[11px] font-mono-tabular text-[#9A6B16] shrink-0">
                        {preset.laras === 'slendro' ? 'Sléndro' : 'Pélog'}
                      </span>
                    </div>
                    <span className="block text-[11px] text-[#57534E] mt-0.5">
                      {preset.form}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#57534E] leading-relaxed">
              {playUserLoop
                ? `Custom 16-beat recording active (${recordedEvents.length} notes captured).`
                : activePreset.description}
            </p>

            {/* Tempo Control */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="sim-tempo" className="font-medium text-[#1C1917]">
                  Tempo (Irama Speed)
                </label>
                <span className="font-mono-tabular text-[#57534E]">{bpm} BPM</span>
              </div>
              <input
                id="sim-tempo"
                type="range"
                min={60}
                max={160}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-full accent-[#9A6B16] cursor-pointer"
              />
            </div>

            {/* 16-Beat Gongan Cycle Grid */}
            <div>
              <div className="flex items-center justify-between text-[11px] text-[#57534E] mb-1.5">
                <span>16-Beat Gongan Cycle</span>
                <span className="font-mono-tabular">
                  {currentBeat >= 0 ? `Beat ${currentBeat + 1}/16` : 'Stopped'}
                </span>
              </div>
              <div className="grid grid-cols-8 gap-1">
                {Array.from({ length: 16 }).map((_, i) => {
                  const isActive = currentBeat === i;
                  const isGong = i === 15;
                  const isKenong = i === 3 || i === 7 || i === 11 || i === 15;
                  return (
                    <div
                      key={i}
                      className={`h-7 rounded flex items-center justify-center text-[11px] font-mono-tabular border transition-colors ${
                        isActive
                          ? isGong
                            ? 'bg-[#9A6B16] text-white border-[#78520E] font-bold'
                            : 'bg-[#1E3A5F] text-white border-[#172B47] font-semibold'
                          : isKenong
                            ? 'bg-[#EAE2D3] text-[#78350F] border-[#D6CEBE]'
                            : 'bg-[#FAF8F4] text-[#57534E] border-[#E5DEC9]'
                      }`}
                      title={
                        isGong
                          ? 'Beat 16: Gong Ageng + Kenong'
                          : isKenong
                            ? `Beat ${i + 1}: Kenong`
                            : `Beat ${i + 1}`
                      }
                    >
                      {i + 1}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Transport & Loop Recorder Controls */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (isRecording) setIsRecording(false);
                  setIsPlaying((p) => !p);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#9A6B16] hover:bg-[#7D5510] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause' : playUserLoop ? 'Play Loop' : 'Play Piece'}
              </button>

              <button
                type="button"
                onClick={toggleRecording}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isRecording
                    ? 'bg-[#B91C1C] text-white border-[#991B1B]'
                    : 'bg-[#FAF8F4] hover:bg-[#EAE2D3] text-[#1C1917] border-[#D6CEBE]'
                }`}
                title="Record your own 16-beat gamelan loop"
              >
                {isRecording ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    Stop Rec
                  </>
                ) : (
                  <>
                    <Circle className="w-3.5 h-3.5 text-[#B91C1C] fill-[#B91C1C]" />
                    Record
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={stopAllPlayback}
                aria-label="Stop and reset cycle"
                className="p-2.5 rounded-xl border border-[#D6CEBE] bg-[#FAF8F4] hover:bg-[#EAE2D3] text-[#1C1917] transition-colors cursor-pointer"
                title="Reset cycle"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
