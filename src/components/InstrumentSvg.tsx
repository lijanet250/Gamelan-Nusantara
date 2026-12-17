import React from 'react';
import { InstrumentEntry } from '../data/gamelanData';

interface InstrumentSvgProps {
  variant: InstrumentEntry['svgVariant'];
  className?: string;
}

export const InstrumentSvg: React.FC<InstrumentSvgProps> = ({ variant, className = 'w-full h-full' }) => {
  switch (variant) {
    case 'kempul':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#EFEAE0" />
          {/* Carved Gayor Stand */}
          <path d="M56 54 H264" stroke="#442E1B" strokeWidth="10" strokeLinecap="round" />
          <path d="M74 54 V206 M246 54 V206" stroke="#442E1B" strokeWidth="8" strokeLinecap="round" />
          <path d="M54 206 H100 M220 206 H266" stroke="#442E1B" strokeWidth="7" strokeLinecap="round" />
          <path d="M120 46 Q160 24 200 46" stroke="#9A6B16" strokeWidth="3.5" fill="none" />
          {/* Hanging cords */}
          <path d="M138 54 L145 94 M182 54 L175 94" stroke="#78350F" strokeWidth="2.5" />
          {/* Kempul Bronze Disc */}
          <circle cx="160" cy="136" r="52" fill="#B4822C" stroke="#6B4710" strokeWidth="3" />
          <circle cx="160" cy="136" r="40" fill="#C9993E" stroke="#8C5D14" strokeWidth="1.5" strokeDasharray="3 4" />
          <circle cx="160" cy="136" r="14" fill="#E3BA63" stroke="#784E0E" strokeWidth="2" />
          <circle cx="156" cy="132" r="4.5" fill="#F7DE9C" opacity="0.7" />
        </svg>
      );

    case 'kenong':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#EFEAE0" />
          {/* Teakwood Cradle Box */}
          <path d="M72 132 L86 196 H234 L248 132 Z" fill="#5A3921" stroke="#3D2413" strokeWidth="3" />
          <path d="M84 150 H236 M90 176 H230" stroke="#9A6B16" strokeWidth="1.5" opacity="0.6" />
          {/* Deep Kettle Dome */}
          <path d="M92 132 C92 94, 228 94, 228 132 Z" fill="#B8862D" stroke="#6B4710" strokeWidth="2.5" />
          <ellipse cx="160" cy="132" rx="68" ry="12" fill="#8C6018" />
          <ellipse cx="160" cy="112" rx="50" ry="14" fill="#CE9F45" />
          {/* Raised Boss */}
          <ellipse cx="160" cy="94" rx="18" ry="12" fill="#E6BE67" stroke="#784E0E" strokeWidth="2" />
          <ellipse cx="155" cy="91" rx="6" ry="3" fill="#FFF0BF" opacity="0.75" />
          {/* Padded Mallet */}
          <path d="M210 198 L266 154" stroke="#442E1B" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="212" cy="196" rx="12" ry="9" fill="#DDD2C0" stroke="#8C7B65" strokeWidth="2" />
        </svg>
      );

    case 'gender':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#EFEAE0" />
          {/* Resonance Bamboo/Metal Tubes */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect
              key={i}
              x={64 + i * 25}
              y={104}
              width="16"
              height={92 - i * 4}
              rx="3"
              fill="#D4C7B0"
              stroke="#8C7B65"
              strokeWidth="1.5"
            />
          ))}
          {/* Carved Frame Sides */}
          <rect x="44" y="76" width="16" height="128" rx="4" fill="#4A2E1A" />
          <rect x="260" y="76" width="16" height="128" rx="4" fill="#4A2E1A" />
          {/* Suspended Thin Bronze Plates */}
          <line x1="60" y1="92" x2="260" y2="92" stroke="#78350F" strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect
              key={i}
              x={61 + i * 25}
              y={80}
              width="22"
              height="16"
              rx="2"
              fill="#D6A442"
              stroke="#784E0E"
              strokeWidth="1.5"
            />
          ))}
          {/* Pair of Disc Mallets */}
          <line x1="108" y1="54" x2="152" y2="42" stroke="#4A2E1A" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="106" cy="54" r="9" fill="#E8DFCF" stroke="#784E0E" strokeWidth="1.5" />
          <line x1="212" y1="54" x2="168" y2="42" stroke="#4A2E1A" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="214" cy="54" r="9" fill="#E8DFCF" stroke="#784E0E" strokeWidth="1.5" />
        </svg>
      );

    case 'kendang':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#EFEAE0" />
          {/* Low Cradle Stand */}
          <path d="M90 176 L106 148 M230 176 L214 148 M82 178 H238" stroke="#3D2413" strokeWidth="6" strokeLinecap="round" />
          {/* Asymmetric Barrel Body (Nangka wood) */}
          <path d="M74 88 Q160 64 246 98 L246 150 Q160 176 74 160 Z" fill="#6E3F1E" stroke="#3D2413" strokeWidth="3" />
          {/* Rawhide Lacing (Janget) */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={`M${90 + i * 26} 84 L${102 + i * 26} 160 M${102 + i * 26} 84 L${90 + i * 26} 160`}
              stroke="#D6C6AE"
              strokeWidth="2"
              opacity="0.85"
            />
          ))}
          {/* Larger Left Head (Dhung) */}
          <ellipse cx="74" cy="124" rx="16" ry="36" fill="#EADCC3" stroke="#5A3921" strokeWidth="3" />
          <ellipse cx="74" cy="124" rx="7" ry="16" fill="#C9B493" opacity="0.7" />
          {/* Smaller Right Head (Tak) */}
          <ellipse cx="246" cy="124" rx="12" ry="26" fill="#EADCC3" stroke="#5A3921" strokeWidth="3" />
          <ellipse cx="246" cy="124" rx="5" ry="11" fill="#C9B493" opacity="0.7" />
        </svg>
      );

    case 'gambang':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#EFEAE0" />
          {/* Boat-Shaped Carved Wooden Trough */}
          <path d="M36 130 L58 186 H262 L284 130 Z" fill="#4E2F1A" stroke="#2D1A0E" strokeWidth="3" />
          <path d="M52 146 H268" stroke="#9A6B16" strokeWidth="1.5" opacity="0.55" />
          {/* Graduated Hardwood Keys */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
            <rect
              key={i}
              x={48 + i * 19}
              y={102 + i * 0.8}
              width="14"
              height={32 - i * 0.8}
              rx="2"
              fill={i % 2 === 0 ? '#8C5327' : '#9E6131'}
              stroke="#3D2413"
              strokeWidth="1.2"
            />
          ))}
          {/* Flexible Beaters */}
          <path d="M84 62 Q130 50 184 74" stroke="#78350F" strokeWidth="2.5" fill="none" />
          <circle cx="82" cy="63" r="8" fill="#EAE0CE" stroke="#78350F" strokeWidth="1.5" />
          <path d="M232 62 Q186 50 132 74" stroke="#78350F" strokeWidth="2.5" fill="none" />
          <circle cx="234" cy="63" r="8" fill="#EAE0CE" stroke="#78350F" strokeWidth="1.5" />
        </svg>
      );

    case 'rebab':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#EFEAE0" />
          {/* Foot Spike */}
          <line x1="160" y1="184" x2="160" y2="216" stroke="#B8862D" strokeWidth="4" strokeLinecap="round" />
          {/* Heart-shaped Parchment Body */}
          <path
            d="M160 120 C125 112, 118 164, 160 188 C202 164, 195 112, 160 120 Z"
            fill="#E5D7BF"
            stroke="#5A3921"
            strokeWidth="4"
          />
          <circle cx="160" cy="148" r="6" fill="#8C5D14" />
          {/* Long Turned Neck & Finial */}
          <line x1="160" y1="122" x2="160" y2="34" stroke="#4A2E1A" strokeWidth="7" strokeLinecap="round" />
          <circle cx="160" cy="28" r="7" fill="#C9993E" stroke="#6B4710" strokeWidth="2" />
          {/* Tuning Pegs */}
          <line x1="138" y1="54" x2="160" y2="54" stroke="#4A2E1A" strokeWidth="4" strokeLinecap="round" />
          <line x1="160" y1="68" x2="182" y2="68" stroke="#4A2E1A" strokeWidth="4" strokeLinecap="round" />
          {/* Twin Strings */}
          <line x1="157" y1="54" x2="157" y2="186" stroke="#A67C2E" strokeWidth="1.2" />
          <line x1="163" y1="68" x2="163" y2="186" stroke="#A67C2E" strokeWidth="1.2" />
          {/* Curved Bow */}
          <path d="M84 152 Q160 132 238 144" stroke="#5A3921" strokeWidth="3" fill="none" />
          <line x1="88" y1="152" x2="234" y2="145" stroke="#FAF6EE" strokeWidth="1.8" />
        </svg>
      );

    case 'suling':
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#EFEAE0" />
          {/* Diagonal Bamboo Flute */}
          <g transform="rotate(-24 160 120)">
            <rect x="44" y="108" width="232" height="22" rx="6" fill="#D5B982" stroke="#785826" strokeWidth="2.5" />
            {/* Rattan Head Ring (Sumping) */}
            <rect x="52" y="106" width="14" height="26" rx="2" fill="#8C5327" />
            {/* Bamboo Nodes */}
            <line x1="120" y1="108" x2="120" y2="130" stroke="#9C7A42" strokeWidth="2" />
            <line x1="204" y1="108" x2="204" y2="130" stroke="#9C7A42" strokeWidth="2" />
            {/* 6 Finger Holes */}
            {[140, 158, 176, 194, 218, 236].map((cx) => (
              <circle key={cx} cx={cx} cy="119" r="3.6" fill="#3D2413" />
            ))}
          </g>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 320 240" className={className} fill="none" aria-hidden="true">
          <rect width="320" height="240" fill="#EFEAE0" />
          <circle cx="160" cy="120" r="48" fill="#B4822C" stroke="#6B4710" strokeWidth="3" />
          <circle cx="160" cy="120" r="14" fill="#E6BE67" />
        </svg>
      );
  }
};
