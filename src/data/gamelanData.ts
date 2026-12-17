import { GamelanVoice, KendangStroke, LarasType } from '../audio/gamelanSynth';

export const GENERATED_IMAGES = {
  heroPendopo: '/src/assets/images/hero_gamelan_pendopo_1797520187707.jpg',
  gongAgeng: '/src/assets/images/instrument_gong_ageng_1797520183708.jpg',
  saronBar: '/src/assets/images/instrument_saron_bar_1797520187130.jpg',
  bonangKettles: '/src/assets/images/instrument_bonang_kettles_1797520187365.jpg',
  wayangGamelan: '/src/assets/images/gallery_wayang_gamelan_1797520185923.jpg',
  balineseKebyar: '/src/assets/images/gallery_balinese_beleganjur_1797520186948.jpg',
} as const;

export type InstrumentFamily = 'Colotomic' | 'Balungan' | 'Elaboration' | 'Rhythm';

export interface InstrumentEntry {
  id: string;
  name: string;
  localSubtitle: string;
  family: InstrumentFamily;
  material: string;
  region: string;
  accessionCode: string;
  image?: string;
  svgVariant:
    | 'gongAgeng'
    | 'saron'
    | 'bonang'
    | 'kempul'
    | 'kenong'
    | 'gender'
    | 'kendang'
    | 'gambang'
    | 'rebab'
    | 'suling';
  shortRole: string;
  description: string;
  playingTechnique: string;
  sampleVoice: GamelanVoice | 'kendang';
  sampleFreq: number;
}

export const INSTRUMENTS: InstrumentEntry[] = [
  {
    id: 'gong-ageng',
    name: 'Gong Ageng',
    localSubtitle: 'The Great Sacred Gong',
    family: 'Colotomic',
    material: 'Hand-forged kerawang bronze (perunggu)',
    region: 'Central & East Java, Bali',
    accessionCode: 'GN-01-COL',
    image: GENERATED_IMAGES.gongAgeng,
    svgVariant: 'gongAgeng',
    shortRole: 'Marks the completion of every major melodic cycle (Gongan).',
    description:
      'Suspended from an intricately carved teakwood frame (gayor), the Gong Ageng is the spiritual and structural anchor of the entire ensemble. Forged from a resonant tin-copper alloy called kerawang, its deep fundamental wave swells slowly across the hall to signal the end and rebirth of each musical cycle.',
    playingTechnique:
      'Struck gently at the central raised boss (pencu) using a large, thickly padded cloth-and-wood beater (tabuh). Never dampened abruptly; its resonance fades naturally.',
    sampleVoice: 'gongAgeng',
    sampleFreq: 58,
  },
  {
    id: 'saron-barung',
    name: 'Saron Demung & Barung',
    localSubtitle: 'Core Melodic Metallophones',
    family: 'Balungan',
    material: 'Cast bronze slabs over carved teakwood trough',
    region: 'Java & Madura',
    accessionCode: 'GN-02-BAL',
    image: GENERATED_IMAGES.saronBar,
    svgVariant: 'saron',
    shortRole: 'Carries the skeletal melody (Balungan) in clear, ringing strokes.',
    description:
      'The Saron family forms the melodic backbone of Javanese gamelan. Thick bronze slabs rest across a hollowed wooden resonator box (rancakan). Saron Demung sounds the lowest, richest octave, Saron Barung plays the middle register, and Saron Peking chimes an octave above with rapid ornamental subdivisions.',
    playingTechnique:
      'Right hand strikes each bronze key with a wooden mallet (tabuh) while the left thumb and forefinger pinch and damp (pathet) the previous key immediately on impact so notes stay crisp.',
    sampleVoice: 'saron',
    sampleFreq: 348.2,
  },
  {
    id: 'bonang-barung',
    name: 'Bonang Barung',
    localSubtitle: 'Double-Row Kettle Gong Rack',
    family: 'Elaboration',
    material: '10–14 domed bronze kettles on taut sisal cords',
    region: 'Central Java, Sunda',
    accessionCode: 'GN-03-ELA',
    image: GENERATED_IMAGES.bonangKettles,
    svgVariant: 'bonang',
    shortRole: 'Anticipates and ornaments the core melody in flowing double strokes.',
    description:
      'Arranged in two parallel rows inside a low carved wooden frame, the Bonang consists of tuned bronze kettle gongs resting on woven cords. Leading the melodic elaboration, the Bonang player anticipates upcoming Balungan tones (mipil) or weaves shimmering octave patterns (gembyangan).',
    playingTechnique:
      'Played seated with two string-wrapped wooden beaters (bindhi), alternating rapid left-right patterns across upper and lower kettle rows.',
    sampleVoice: 'bonang',
    sampleFreq: 400.4,
  },
  {
    id: 'kenong',
    name: 'Kenong & Kethuk',
    localSubtitle: 'Horizontal Structural Kettles',
    family: 'Colotomic',
    material: 'Deep-rimmed bronze kettles in individual box cradles',
    region: 'Central & East Java',
    accessionCode: 'GN-04-COL',
    svgVariant: 'kenong',
    shortRole: 'Subdivides the Gongan cycle into balanced four-beat phrases (Gatra).',
    description:
      'Larger and taller-walled than Bonang kettles, Kenong sit individually on crossed ropes inside wooden boxes. Every four-beat phrase (gatra) is punctuated by a resonant Kenong stroke, guiding listeners through the symmetric architecture of the piece.',
    playingTechnique:
      'Struck downward onto the central boss with a padded cylindrical beater, allowing the high, singing overtone to bloom over the metallophones.',
    sampleVoice: 'kenong',
    sampleFreq: 459.2,
  },
  {
    id: 'kempul',
    name: 'Kempul',
    localSubtitle: 'Suspended Mid-Register Gongs',
    family: 'Colotomic',
    material: 'Hammered bronze with raised central boss',
    region: 'Java & Bali',
    accessionCode: 'GN-05-COL',
    svgVariant: 'kempul',
    shortRole: 'Punctuates intermediate beats between Kenong strokes.',
    description:
      'Hung alongside the Gong Ageng and Gong Suwukan on the same carved gayor rack, Kempul are medium-sized hanging gongs tuned to specific pitches of the Slendro or Pelog scale. They answer the Kenong in alternating syncopated symmetry.',
    playingTechnique:
      'Struck with a padded mallet and lightly damped with the side of the mallet or hand when the next phrase requires a clean harmonic shift.',
    sampleVoice: 'kempul',
    sampleFreq: 348.2,
  },
  {
    id: 'kendang',
    name: 'Kendang',
    localSubtitle: 'Double-Headed Tempo Conductor',
    family: 'Rhythm',
    material: 'Hollowed jackfruit wood (nangka) & water buffalo skin',
    region: 'Across Indonesia',
    accessionCode: 'GN-06-RHY',
    svgVariant: 'kendang',
    shortRole: 'Directs tempo changes (Irama), dynamics, and dance cues.',
    description:
      'In traditional gamelan there is no baton-waving conductor—the Kendang player leads the entire orchestra through acoustic drum vocabulary. Using distinct palm and finger strokes on two differently sized drumheads, the drummer signals accelerations, sudden stops (suwuk), and wayang puppet movements.',
    playingTechnique:
      'Played horizontally across the lap or on a low stand. Deep bass "dhung" strokes come from the larger head; sharp "tak" and muted "ket" slaps come from the smaller head.',
    sampleVoice: 'kendang',
    sampleFreq: 145,
  },
  {
    id: 'gender-barung',
    name: 'Gender Barung',
    localSubtitle: 'Resonator-Tube Thin Metallophone',
    family: 'Elaboration',
    material: 'Thin hammered bronze plates over bamboo/zinc tubes',
    region: 'Central Java & Bali',
    accessionCode: 'GN-07-ELA',
    svgVariant: 'gender',
    shortRole: 'Weaves continuous two-handed contrapuntal melodies (cengkok).',
    description:
      'Unlike the heavy Saron bars, Gender plates are thin, suspended on cords above individual cylindrical resonators that amplify their delicate sustain. In Wayang Kulit shadow theatre, the Gender sustains an ethereal harmonic carpet beneath the narrator’s voice.',
    playingTechnique:
      'Both hands play independent contrapuntal lines simultaneously using disc-headed padded mallets, damping each key with the wrist or thumb edge as the next strikes.',
    sampleVoice: 'bonang',
    sampleFreq: 528,
  },
  {
    id: 'gambang-kayu',
    name: 'Gambang Kayu',
    localSubtitle: 'Hardwood Resonant Xylophone',
    family: 'Elaboration',
    material: '18–21 ironwood (ulin) bars over carved wooden box',
    region: 'Java, Sunda & Betawi',
    accessionCode: 'GN-08-ELA',
    svgVariant: 'gambang',
    shortRole: 'Adds cascading wooden ripples across three octaves.',
    description:
      'Providing a warm, dry organic contrast to the shimmering bronze, the Gambang features 18 to 21 graduated hardwood keys resting on pins over a boat-shaped resonator trough. It spans the widest pitch range of any percussive gamelan instrument.',
    playingTechnique:
      'Played rapidly in parallel octaves or rhythmic flourishes using two flexible horn-stemmed beaters tipped with felt discs.',
    sampleVoice: 'peking',
    sampleFreq: 400.4,
  },
  {
    id: 'rebab',
    name: 'Rebab',
    localSubtitle: 'Two-Stringed Bowed Lute',
    family: 'Elaboration',
    material: 'Carved teakwood, brass spike & parchment belly',
    region: 'Java & Sunda',
    accessionCode: 'GN-09-ELA',
    svgVariant: 'rebab',
    shortRole: 'Guides vocal intonation and expresses lyrical modal nuance (Pathet).',
    description:
      'Holding an intimate human vocal quality, the two-stringed spike fiddle establishes the melodic atmosphere (pathet) in soft Javanese ensembles. Its unfretted fingerboard enables expressive slides and microtonal ornaments unavailable on fixed bronze keys.',
    playingTechnique:
      'Held upright on the floor while seated; bowed smoothly across two taut brass strings with a loose horsehair bow tensioned by the player’s fingers.',
    sampleVoice: 'saron',
    sampleFreq: 459.2,
  },
  {
    id: 'suling-bambu',
    name: 'Suling Bambu',
    localSubtitle: 'End-Blown Bamboo Ring Flute',
    family: 'Elaboration',
    material: 'Thin-walled bamboo (tamiang) & rattan ring',
    region: 'Sunda, Java & Bali',
    accessionCode: 'GN-10-ELA',
    svgVariant: 'suling',
    shortRole: 'Floats airy, ornamental phrases above the bronze ensemble.',
    description:
      'Crafted from aged thin bamboo with a delicate rattan band encircling its blowing end, the Suling breathes pastoral warmth into gamelan textures—especially prominent in Sundanese Degung and Javanese soft-style (klenengan) repertoire.',
    playingTechnique:
      'Played vertically with circular breathing in Sundanese traditions, ornamenting phrase endings near Kenong and Gong arrivals.',
    sampleVoice: 'peking',
    sampleFreq: 528,
  },
];

export interface HistoryMilestone {
  era: string;
  periodLabel: string;
  title: string;
  summary: string;
  culturalNote: string;
}

export const HISTORY_MILESTONES: HistoryMilestone[] = [
  {
    era: '8th – 9th Century CE',
    periodLabel: 'Ancient Mataram & Sailendra',
    title: 'Stone Reliefs at Borobudur',
    summary:
      'Carved bas-reliefs along the hidden base and galleries of Borobudur Temple depict early ensembles of suspended gongs, bronze metallophones, flutes, and barrel drums—confirming that gong-chime orchestration flourished across Java centuries before European contact.',
    culturalNote: 'Archaeological relief panels, Central Java',
  },
  {
    era: '13th – 15th Century CE',
    periodLabel: 'Majapahit Era',
    title: 'Bronze Craftsmanship & Archipelago Spread',
    summary:
      'During the maritime height of Majapahit, master smiths (empu) perfected high-tin kerawang bronze metallurgy. Javanese court ensembles traveled outward to Bali, Madura, and coastal Sumatra, seeding distinct regional gamelan lineages.',
    culturalNote: 'Etymology: Javanese "gamel" (to strike or handle with a mallet)',
  },
  {
    era: '15th – 16th Century CE',
    periodLabel: 'Wali Songo Cultural Synthesis',
    title: 'Gamelan Sekaten & Spiritual Dialogue',
    summary:
      'Islamic scholars known as the Wali Songo—including Sunan Kalijaga and Sunan Bonang—embraced gamelan and Wayang Kulit shadow theatre as communal bridges of philosophy, composing sacred Sekaten repertoires still performed in Yogyakarta and Surakarta.',
    culturalNote: 'Sacred Gamelan Kyai Sekati tradition',
  },
  {
    era: '18th – 20th Century CE',
    periodLabel: 'Keraton Courts & Balinese Kebyar',
    title: 'Refinement of Sléndro, Pélog & Gong Kebyar',
    summary:
      'In the royal courts of Yogyakarta and Surakarta, refined soft-style klenengan and codified Kepatihan cipher notation matured. Meanwhile in early 20th-century North Bali, Gong Kebyar erupted with lightning-fast interlocking kotekan and dramatic dynamic contrasts.',
    culturalNote: 'Birth of modern conservatory notation & regional styles',
  },
  {
    era: 'December 2021',
    periodLabel: 'Global Living Heritage',
    title: 'UNESCO Intangible Cultural Heritage',
    summary:
      'UNESCO officially inscribed Indonesian Gamelan on the Representative List of the Intangible Cultural Heritage of Humanity, honoring its living philosophy of communal harmony (gotong royong), intergenerational teaching, and sustainable craftsmanship.',
    culturalNote: 'Inscribed under UNESCO Convention, Indonesia',
  },
];

export interface GamelanStyleType {
  id: string;
  name: string;
  region: string;
  tempoCharacter: string;
  signatureFeature: string;
  description: string;
  keyInstruments: string[];
  sampleScale: LarasType;
}

export const GAMELAN_TYPES: GamelanStyleType[] = [
  {
    id: 'javanese-ageng',
    name: 'Javanese Gamelan Ageng',
    region: 'Yogyakarta & Surakarta (Central Java)',
    tempoCharacter: 'Meditative, layered, flowing Irama shifts',
    signatureFeature: 'Paired Sléndro & Pélog ensembles with vocal pesindhèn',
    description:
      'Known for philosophical poise and deep acoustic warmth, a full Central Javanese Gamelan Ageng comprises up to 75 instruments divided into twin Sléndro and Pélog sets. Soft elaborating instruments (Gender, Rebab, Gambang, Suling) weave delicate counterpoint around the bronze Balungan.',
    keyInstruments: ['Saron Family', 'Bonang Barung', 'Gender', 'Rebab', 'Gong Ageng'],
    sampleScale: 'slendro',
  },
  {
    id: 'balinese-kebyar',
    name: 'Balinese Gamelan Gong Kebyar',
    region: 'Bali',
    tempoCharacter: 'Explosive, virtuosic, sudden dynamic swells',
    signatureFeature: 'Paired Ombak beating & rapid Kotekan interlocking',
    description:
      '"Kebyar" means to flare up like a bursting flame. Balinese ensembles tune pairs of Gangsa metallophones slightly apart (pengumbang and pengisep) to create a vivid shimmering wave (ombak), executing dazzling interlocking two-player melodies (polos and sangsih) at high speed.',
    keyInstruments: ['Gangsa Ugal', 'Pemade & Kantilan', 'Reyong', 'Kendang Cedugan', 'Ceng-Ceng'],
    sampleScale: 'pelog',
  },
  {
    id: 'sundanese-degung',
    name: 'Sundanese Gamelan Degung',
    region: 'West Java (Parahyangan)',
    tempoCharacter: 'Lyrical, pastoral, intimate chamber scale',
    signatureFeature: 'Soaring bamboo Suling above velvety Bonang & Jengglong',
    description:
      'Compact and deeply expressive, Sundanese Degung centers on a five-tone Pélog Degung mode. Its signature voice pairs the breathy ornamental phrases of the bamboo Suling flute with low Jengglong kettle gongs and warm Kendang rhythms.',
    keyInstruments: ['Bonang Degung', 'Saron Cempres', 'Jengglong', 'Suling Sunda', 'Kendang'],
    sampleScale: 'pelog',
  },
  {
    id: 'gamelan-sekaten',
    name: 'Gamelan Sekaten',
    region: 'Yogyakarta, Surakarta & Cirebon Courts',
    tempoCharacter: 'Solemn, majestic, resonant outdoor projection',
    signatureFeature: 'Oversized thick bronze keys struck with heavy wooden mallets',
    description:
      'Among the oldest surviving ceremonial ensembles in Java, Gamelan Sekaten omits delicate soft instruments in favor of monumental bronze Saron, Demung, and Bonang that project across royal palace courtyards during annual heritage festivals.',
    keyInstruments: ['Saron Demung Ageng', 'Bonang Rancakan', 'Bedug Drum', 'Kempyang'],
    sampleScale: 'pelog',
  },
];

export interface RepertoireStep {
  beat: number; // 0..15
  degreeIdx: number | null; // index into current scale degrees
  kenong?: boolean;
  kempul?: boolean;
  gong?: boolean;
  kendang?: KendangStroke;
}

export interface RepertoirePreset {
  id: string;
  title: string;
  form: string;
  laras: LarasType;
  bpm: number;
  description: string;
  steps: RepertoireStep[];
}

export const REPERTOIRE_PRESETS: RepertoirePreset[] = [
  {
    id: 'ricik-ricik',
    title: 'Lancaran Ricik-Ricik',
    form: 'Lancaran (16-Beat Cycle)',
    laras: 'slendro',
    bpm: 112,
    description:
      'A classic joyful Javanese Lancaran celebrating flowing mountain streams. Listen for Kenong every 4 beats and Gong Ageng anchoring beat 16.',
    steps: [
      { beat: 0, degreeIdx: 2, kendang: 'dhung' },
      { beat: 1, degreeIdx: 3, kendang: 'tak' },
      { beat: 2, degreeIdx: 2, kendang: 'ket' },
      { beat: 3, degreeIdx: 1, kenong: true, kendang: 'tong' },
      { beat: 4, degreeIdx: 2, kendang: 'dhung' },
      { beat: 5, degreeIdx: 3, kempul: true, kendang: 'tak' },
      { beat: 6, degreeIdx: 2, kendang: 'ket' },
      { beat: 7, degreeIdx: 1, kenong: true, kendang: 'tong' },
      { beat: 8, degreeIdx: 4, kendang: 'dhung' },
      { beat: 9, degreeIdx: 3, kempul: true, kendang: 'tak' },
      { beat: 10, degreeIdx: 2, kendang: 'ket' },
      { beat: 11, degreeIdx: 1, kenong: true, kendang: 'tong' },
      { beat: 12, degreeIdx: 2, kendang: 'dhung' },
      { beat: 13, degreeIdx: 1, kempul: true, kendang: 'tak' },
      { beat: 14, degreeIdx: 0, kendang: 'dhung' },
      { beat: 15, degreeIdx: 4, kenong: true, gong: true, kendang: 'dhung' },
    ],
  },
  {
    id: 'kebo-giro',
    title: 'Gending Kebo Giro',
    form: 'Ceremonial Lancaran (16-Beat Cycle)',
    laras: 'slendro',
    bpm: 104,
    description:
      'Traditionally performed to welcome newlyweds and honored guests in Javanese celebrations, marked by bright interlocking motifs.',
    steps: [
      { beat: 0, degreeIdx: 3, kendang: 'dhung' },
      { beat: 1, degreeIdx: 4, kendang: 'tak' },
      { beat: 2, degreeIdx: 3, kendang: 'ket' },
      { beat: 3, degreeIdx: 4, kenong: true, kendang: 'tong' },
      { beat: 4, degreeIdx: 5, kendang: 'dhung' },
      { beat: 5, degreeIdx: 4, kempul: true, kendang: 'tak' },
      { beat: 6, degreeIdx: 3, kendang: 'ket' },
      { beat: 7, degreeIdx: 2, kenong: true, kendang: 'tong' },
      { beat: 8, degreeIdx: 1, kendang: 'dhung' },
      { beat: 9, degreeIdx: 2, kempul: true, kendang: 'tak' },
      { beat: 10, degreeIdx: 3, kendang: 'ket' },
      { beat: 11, degreeIdx: 4, kenong: true, kendang: 'tong' },
      { beat: 12, degreeIdx: 3, kendang: 'dhung' },
      { beat: 13, degreeIdx: 2, kempul: true, kendang: 'tak' },
      { beat: 14, degreeIdx: 1, kendang: 'dhung' },
      { beat: 15, degreeIdx: 0, kenong: true, gong: true, kendang: 'dhung' },
    ],
  },
  {
    id: 'ladrang-wilujeng',
    title: 'Ladrang Wilujeng (Excerpt)',
    form: 'Ladrang (Pélog Bem)',
    laras: 'pelog',
    bpm: 88,
    description:
      'A serene welcoming piece ("Wilujeng" means peace and well-being) showcasing the distinctive asymmetric intervals of the 7-tone Pélog scale.',
    steps: [
      { beat: 0, degreeIdx: 1, kendang: 'dhung' },
      { beat: 1, degreeIdx: 0, kendang: 'ket' },
      { beat: 2, degreeIdx: 1, kendang: 'tong' },
      { beat: 3, degreeIdx: 5, kenong: true, kendang: 'dhung' },
      { beat: 4, degreeIdx: 4, kendang: 'tak' },
      { beat: 5, degreeIdx: 5, kempul: true, kendang: 'ket' },
      { beat: 6, degreeIdx: 2, kendang: 'tong' },
      { beat: 7, degreeIdx: 1, kenong: true, kendang: 'dhung' },
      { beat: 8, degreeIdx: 2, kendang: 'tak' },
      { beat: 9, degreeIdx: 4, kempul: true, kendang: 'ket' },
      { beat: 10, degreeIdx: 5, kendang: 'tong' },
      { beat: 11, degreeIdx: 4, kenong: true, kendang: 'dhung' },
      { beat: 12, degreeIdx: 2, kendang: 'tak' },
      { beat: 13, degreeIdx: 1, kempul: true, kendang: 'ket' },
      { beat: 14, degreeIdx: 0, kendang: 'tong' },
      { beat: 15, degreeIdx: 5, kenong: true, gong: true, kendang: 'dhung' },
    ],
  },
  {
    id: 'kotekan-etude',
    title: 'Balinese Kotekan Etude',
    form: 'Fast Interlocking Cycle',
    laras: 'pelog',
    bpm: 136,
    description:
      'Demonstrates rapid Balinese rhythmic interplay across bright Pélog pitches with accented Kendang punctuation and shimmering Ombak resonance.',
    steps: [
      { beat: 0, degreeIdx: 0, kendang: 'dhung' },
      { beat: 1, degreeIdx: 2, kendang: 'tak' },
      { beat: 2, degreeIdx: 4, kendang: 'tak' },
      { beat: 3, degreeIdx: 6, kenong: true, kendang: 'dhung' },
      { beat: 4, degreeIdx: 4, kendang: 'tak' },
      { beat: 5, degreeIdx: 2, kempul: true, kendang: 'ket' },
      { beat: 6, degreeIdx: 4, kendang: 'tak' },
      { beat: 7, degreeIdx: 5, kenong: true, kendang: 'dhung' },
      { beat: 8, degreeIdx: 6, kendang: 'tak' },
      { beat: 9, degreeIdx: 4, kempul: true, kendang: 'ket' },
      { beat: 10, degreeIdx: 2, kendang: 'tak' },
      { beat: 11, degreeIdx: 4, kenong: true, kendang: 'dhung' },
      { beat: 12, degreeIdx: 2, kendang: 'tak' },
      { beat: 13, degreeIdx: 1, kempul: true, kendang: 'ket' },
      { beat: 14, degreeIdx: 2, kendang: 'tak' },
      { beat: 15, degreeIdx: 0, kenong: true, gong: true, kendang: 'dhung' },
    ],
  },
];

export interface GalleryExhibitionItem {
  id: string;
  title: string;
  tradition: string;
  location: string;
  category: 'Theatre' | 'Temple & Ritual' | 'Court Heritage' | 'Concert';
  image?: string;
  caption: string;
  story: string;
  culturalSignificance: string;
  soundCueLabel: string;
  presetId: string;
}

export const GALLERY_ITEMS: GalleryExhibitionItem[] = [
  {
    id: 'wayang-kulit',
    title: 'Wayang Kulit Shadow Theatre',
    tradition: 'Central Javanese All-Night Performance',
    location: 'Yogyakarta & Surakarta',
    category: 'Theatre',
    image: GENERATED_IMAGES.wayangGamelan,
    caption: 'Fig. 1 — Dalang puppeteer directing shadow silhouettes beneath the blencong oil lamp while gamelan musicians follow wooden keprak cues.',
    story:
      'From dusk until dawn, a single master puppeteer (dalang) voices dozens of characters, manipulates intricately perforated buffalo-hide puppets, and cues a full gamelan orchestra using foot-tapped bronze plates (keprak).',
    culturalSignificance:
      'Unites philosophy, epic Mahabharata and Ramayana storytelling, and live musical improvisation into a single nocturnal communal gathering.',
    soundCueLabel: 'Preview Sléndro Theatre Motif',
    presetId: 'ricik-ricik',
  },
  {
    id: 'bali-gong-kebyar',
    title: 'Balinese Temple Gong Kebyar',
    tradition: 'Odalan Temple Ceremony & Festival',
    location: 'Ubud & Gianyar, Bali',
    category: 'Temple & Ritual',
    image: GENERATED_IMAGES.balineseKebyar,
    caption: 'Fig. 2 — Musicians in woven ceremonial kain and udeng headdresses performing synchronized gangsa patterns in a carved sandstone temple courtyard.',
    story:
      'In Bali, gamelan belongs to village banjar communities rather than closed courts. During temple anniversaries (odalan), ensembles perform blazing interlocking passages that accompany Legong, Baris, and Kecak-inspired dances.',
    culturalSignificance:
      'Exemplifies collective precision: two neighboring players interlock notes at double speed so no single musician could play the line alone.',
    soundCueLabel: 'Preview Pélog Kebyar Etude',
    presetId: 'kotekan-etude',
  },
  {
    id: 'pendopo-klenengan',
    title: 'Keraton Pendopo Klenengan',
    tradition: 'Royal Pavilion Chamber Music',
    location: 'Kraton Ngayogyakarta Hadiningrat',
    category: 'Court Heritage',
    image: GENERATED_IMAGES.heroPendopo,
    caption: 'Fig. 3 — Full bronze ensemble arranged inside an open-air carved teakwood pendopo bathed in late afternoon light.',
    story:
      'Built without exterior walls, the Javanese pendopo lets bronze overtones travel smoothly across woven mats and pillars. During klenengan gatherings, musicians play purely for attentive listening rather than dance accompaniment.',
    culturalSignificance:
      'Demonstrates the architecture of Javanese acoustics, where open pavilion roofs act as natural wooden soundboards.',
    soundCueLabel: 'Preview Ladrang Wilujeng',
    presetId: 'ladrang-wilujeng',
  },
  {
    id: 'sekaten-festival',
    title: 'Gamelan Sekaten Procession',
    tradition: 'Grebeg Maulud Sacred Heritage',
    location: 'Alun-Alun Utara, Yogyakarta & Solo',
    category: 'Court Heritage',
    caption: 'Fig. 4 — Archival plate illustrating the monumental Sekaten bronze Saron and Bedug drums placed in twin mosque courtyard pavilions.',
    story:
      'Once a year, two centuries-old sacred ensembles—Kyai Gunturmadu and Kyai Nagawilaga—are carried from the palace to the Grand Mosque courtyard and played continuously for seven days.',
    culturalSignificance:
      'Preserves 16th-century sacred bronze tuning and civic festival traditions connecting royal heritage with public life.',
    soundCueLabel: 'Preview Ceremonial Kebo Giro',
    presetId: 'kebo-giro',
  },
  {
    id: 'ramayana-sendratari',
    title: 'Sendratari Ramayana Ballet',
    tradition: 'Open-Air Temple Dance Drama',
    location: 'Prambanan Temple Complex',
    category: 'Theatre',
    caption: 'Fig. 5 — Dramatic choreography set against floodlit 9th-century Hindu temple spires accompanied by dynamic Kendang and Saron accents.',
    story:
      'Combining seni (art), drama, and tari (dance) without spoken dialogue, Sendratari tells stories entirely through Classical Javanese movement and expressive gamelan tempo shifts led by the Kendang.',
    culturalSignificance:
      'Bridges ancient architectural heritage with contemporary Indonesian performing arts.',
    soundCueLabel: 'Preview Ricik-Ricik Dance Pulse',
    presetId: 'ricik-ricik',
  },
  {
    id: 'sundanese-kacapi-degung',
    title: 'Sundanese Degung Chamber Evening',
    tradition: 'West Javanese Pastoral Ensemble',
    location: 'Bandung & Garut, West Java',
    category: 'Concert',
    caption: 'Fig. 6 — Intimate ensemble pairing bamboo Suling melody with resonant Bonang Degung and low Jengglong gongs.',
    story:
      'Rooted in the misty highlands of Parahyangan, Sundanese Degung trims away towering racks in favor of lyrical intimacy, often underscoring contemporary acoustic concerts and classical Sundanese poetry.',
    culturalSignificance:
      'Highlights Indonesia’s extraordinary regional diversity within the broader gamelan family.',
    soundCueLabel: 'Preview Pélog Degung Texture',
    presetId: 'ladrang-wilujeng',
  },
];

export interface QuizQuestion {
  id: string;
  category: string;
  type: 'text' | 'audio-instrument' | 'audio-scale';
  prompt: string;
  audioHint?: string;
  audioTrigger?: {
    kind: 'voice' | 'scale';
    voice?: GamelanVoice | 'kendang';
    freq?: number;
    laras?: LarasType;
  };
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    category: 'Origins & Etymology',
    type: 'text',
    prompt: 'What does the Javanese root word "gamel" mean, giving rise to the name "gamelan"?',
    options: [
      'To strike or handle with a mallet',
      'Sacred mountain echo',
      'Golden royal crown',
      'Five-stringed harp',
    ],
    correctIndex: 0,
    explanation:
      'Gamelan derives from the Javanese word "gamel" (to strike or handle with a hammer/mallet) combined with the noun suffix "-an", referring to the ensemble of struck bronze instruments.',
  },
  {
    id: 'q2',
    category: 'Ear Training · Instrument',
    type: 'audio-instrument',
    prompt: 'Listen to this instrument sound. Which member of the gamelan ensemble did you hear?',
    audioHint: 'Notice the deep sub-fundamental and slow, majestic 5-second swell.',
    audioTrigger: {
      kind: 'voice',
      voice: 'gongAgeng',
      freq: 58,
    },
    options: ['Saron Peking', 'Gong Ageng', 'Kendang Tak Slap', 'Gambang Kayu'],
    correctIndex: 1,
    explanation:
      'That deep, blooming low resonance is the Gong Ageng—the largest suspended gong that marks the completion of every Gongan cycle.',
  },
  {
    id: 'q3',
    category: 'Scales & Tuning',
    type: 'text',
    prompt: 'How many tones per octave are found in a traditional Javanese Sléndro scale?',
    options: ['Seven tones', 'Twelve chromatic tones', 'Five tones', 'Four tones'],
    correctIndex: 2,
    explanation:
      'Sléndro is an approximately equidistant five-tone (pentatonic) scale using cipher tones 1, 2, 3, 5, and 6—omitting tones 4 and 7 found in Pélog.',
  },
  {
    id: 'q4',
    category: 'Ear Training · Scale',
    type: 'audio-scale',
    prompt: 'Listen to this ascending scale sequence. Is it tuned in bright 5-tone Sléndro or asymmetric 7-tone Pélog?',
    audioHint: 'Count the distinct steps and listen for tight semitone-like intervals.',
    audioTrigger: {
      kind: 'scale',
      laras: 'pelog',
    },
    options: [
      'Sléndro (5-tone pentatonic)',
      'Pélog (7-tone heptatonic)',
      'Western C Major diatonic',
      'Whole-tone hexatonic',
    ],
    correctIndex: 1,
    explanation:
      'You heard all seven tones (1–2–3–4–5–6–7) of the Pélog scale, characterized by contrasting narrow and wide intervals.',
  },
  {
    id: 'q5',
    category: 'Musical Structure',
    type: 'text',
    prompt: 'In gamelan ensembles, which musician acts as the tempo conductor signaling accelerations and stops?',
    options: ['The Gong Ageng player', 'The Suling flutist', 'The Kendang drummer', 'The Saron Peking player'],
    correctIndex: 2,
    explanation:
      'The Kendang player leads the orchestra with acoustic drum patterns, signaling transitions between Irama density levels, dance accents, and endings (suwuk).',
  },
  {
    id: 'q6',
    category: 'Acoustics & Regional Styles',
    type: 'text',
    prompt: 'What creates the signature shimmering wave ("ombak") heard in Balinese Gong Kebyar metallophones?',
    options: [
      'Electronic amplification under the keys',
      'Tuning paired instruments slightly apart in pitch',
      'Pouring water inside the resonator tubes',
      'Striking two keys with steel hammers',
    ],
    correctIndex: 1,
    explanation:
      'Balinese paired instruments (pengumbang and pengisep) are deliberately tuned a few Hertz apart, producing acoustic interference beating known as "ombak" (ocean wave).',
  },
  {
    id: 'q7',
    category: 'Ear Training · Percussion',
    type: 'audio-instrument',
    prompt: 'Listen closely to this sharp, dry acoustic strike. Which stroke or instrument is it?',
    audioHint: 'A crisp high-frequency rim snap rather than sustained bronze ringing.',
    audioTrigger: {
      kind: 'voice',
      voice: 'kendang',
      freq: 1950,
    },
    options: ['Kenong Kettle', 'Kendang Drum', 'Kempul Hanging Gong', 'Gender Barung'],
    correctIndex: 1,
    explanation:
      'That percussive skin-and-wood transient is the Kendang double-headed barrel drum—essential for rhythmic punctuation.',
  },
  {
    id: 'q8',
    category: 'History & Archaeology',
    type: 'text',
    prompt: 'Where do the oldest visual stone depictions of Javanese gong-and-metallophone ensembles appear?',
    options: [
      'Borobudur Temple reliefs (8th–9th century CE)',
      '19th-century Dutch colonial maps',
      'Prambanan shadow-puppet museum inscriptions from 1920',
      'Makassar harbor trade ledgers from 1750',
    ],
    correctIndex: 0,
    explanation:
      'Bas-reliefs carved into Borobudur Temple in Central Java depict ancient ensembles with gongs, bronze bars, drums, and flutes dating back to the 8th–9th centuries CE.',
  },
  {
    id: 'q9',
    category: 'Technique & Craft',
    type: 'text',
    prompt: 'What is "pathet" / damping technique when playing a Saron metallophone?',
    options: [
      'Polishing bronze bars before each concert',
      'Pinching the previous vibrating key with the left hand as the next key is struck',
      'Flipping the wooden mallet upside down',
      'Playing only on beat 16 of the Gongan',
    ],
    correctIndex: 1,
    explanation:
      'Because bronze bars ring for several seconds, skilled Saron players pinch the previous bar with thumb and forefinger at the exact moment of the next strike to keep melodies clear.',
  },
  {
    id: 'q10',
    category: 'Regional Diversity',
    type: 'text',
    prompt: 'Which West Javanese gamelan tradition is famous for pairing bamboo Suling flute melodies with Jengglong and Bonang?',
    options: [
      'Gamelan Gong Kebyar',
      'Sundanese Gamelan Degung',
      'Gamelan Sekaten',
      'Balinese Beleganjur',
    ],
    correctIndex: 1,
    explanation:
      'Sundanese Gamelan Degung from West Java features an intimate, lyrical chamber aesthetic led by the breathy bamboo Suling alongside Bonang Degung and Jengglong.',
  },
];
