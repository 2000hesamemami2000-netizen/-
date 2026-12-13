import React, { useState } from 'react';
import { RARITY_META, REALM_META } from '../../data/cards';
import { AnimalCard } from '../../types/game';

interface CreatureArtProps {
  card: AnimalCard;
  className?: string;
}

type Archetype =
  | 'SHARK'
  | 'WHALE'
  | 'OCTOPUS'
  | 'BILLFISH'
  | 'AMMONITE'
  | 'BIG_CAT'
  | 'ELEPHANT'
  | 'WOLF'
  | 'BEAR'
  | 'GORILLA'
  | 'HIPPO'
  | 'RHINO'
  | 'RAPTOR_BIRD'
  | 'OWL'
  | 'CORVID'
  | 'FLIGHTLESS_BIRD'
  | 'SEABIRD'
  | 'CROC'
  | 'SERPENT'
  | 'TURTLE'
  | 'LIZARD'
  | 'TREX'
  | 'ANKYLO'
  | 'DRAGON'
  | 'PHOENIX'
  | 'GRIFFIN'
  | 'HYDRA'
  | 'UNICORN'
  | 'KRAKEN'
  | 'MINOTAUR'
  | 'WEREWOLF'
  | 'SIMURGH'
  | 'BASILISK';

function getArchetype(id: string): Archetype {
  switch (id) {
    case 'great_white_shark':
    case 'megalodon':
      return 'SHARK';
    case 'blue_whale':
    case 'orca':
    case 'bottlenose_dolphin':
    case 'narwhal':
    case 'pliosaur':
    case 'mosasaurus':
      return 'WHALE';
    case 'giant_octopus':
      return 'OCTOPUS';
    case 'sailfish':
    case 'swordfish':
    case 'sawfish':
      return 'BILLFISH';
    case 'giant_ammonite':
      return 'AMMONITE';
    case 'lion':
    case 'tiger':
    case 'cheetah':
    case 'saber_tooth_tiger':
      return 'BIG_CAT';
    case 'african_elephant':
    case 'woolly_mammoth':
      return 'ELEPHANT';
    case 'gray_wolf':
    case 'dire_wolf':
      return 'WOLF';
    case 'polar_bear':
      return 'BEAR';
    case 'gorilla':
      return 'GORILLA';
    case 'hippopotamus':
      return 'HIPPO';
    case 'woolly_rhino':
      return 'RHINO';
    case 'golden_eagle':
    case 'peregrine_falcon':
      return 'RAPTOR_BIRD';
    case 'great_owl':
      return 'OWL';
    case 'raven':
      return 'CORVID';
    case 'ostrich':
    case 'cassowary':
    case 'moa':
    case 'dodo':
    case 'terror_bird':
    case 'elephant_bird':
      return 'FLIGHTLESS_BIRD';
    case 'pelican':
    case 'albatross':
      return 'SEABIRD';
    case 'nile_crocodile':
    case 'deinosuchus':
      return 'CROC';
    case 'anaconda':
    case 'king_cobra':
    case 'python':
      return 'SERPENT';
    case 'giant_tortoise':
      return 'TURTLE';
    case 'komodo_dragon':
    case 'marine_iguana':
    case 'gecko':
      return 'LIZARD';
    case 'tyrannosaurus':
      return 'TREX';
    case 'ankylosaurus':
      return 'ANKYLO';
    case 'fire_dragon':
    case 'ice_dragon':
      return 'DRAGON';
    case 'phoenix':
    case 'shadow_phoenix':
      return 'PHOENIX';
    case 'griffin':
      return 'GRIFFIN';
    case 'hydra':
      return 'HYDRA';
    case 'unicorn':
      return 'UNICORN';
    case 'kraken':
      return 'KRAKEN';
    case 'minotaur':
      return 'MINOTAUR';
    case 'werewolf':
      return 'WEREWOLF';
    case 'simurgh':
      return 'SIMURGH';
    case 'basilisk':
      return 'BASILISK';
    default:
      return 'BIG_CAT';
  }
}

function renderCreatureSilhouette(archetype: Archetype, cardId: string, accent: string) {
  const isIce = cardId === 'ice_dragon';
  const isShadow = cardId === 'shadow_phoenix';
  const mainFill = isIce ? '#BAE6FD' : isShadow ? '#E9D5FF' : '#F8E7B9';
  const shadowFill = isIce ? '#0284C7' : isShadow ? '#6B21A8' : accent;

  switch (archetype) {
    case 'SHARK':
      return (
        <g>
          <path d="M22 104 C48 76, 86 60, 128 66 L142 36 L154 68 C176 74, 198 84, 214 96 C198 106, 174 112, 152 114 L144 134 L132 114 C96 116, 62 110, 42 122 L28 136 L34 112 L16 96 Z" fill={mainFill} opacity="0.92" />
          <path d="M56 96 C88 86, 148 84, 198 96 C168 108, 102 108, 56 96 Z" fill={shadowFill} opacity="0.35" />
          <path d="M168 88 L174 92 L168 95 Z" fill="#0B1318" />
          <path d="M132 82 L130 98 M138 82 L136 98 M144 83 L142 97" stroke="#0B1318" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'WHALE':
      return (
        <g>
          <path d="M24 102 C46 72, 92 54, 146 60 C182 64, 208 82, 214 98 C200 112, 166 118, 124 116 C86 114, 54 112, 34 126 L18 138 L24 114 L12 94 Z" fill={mainFill} opacity="0.92" />
          {cardId === 'narwhal' && <path d="M204 88 L236 74 L206 94 Z" fill="#FDE68A" />}
          {cardId === 'orca' && <ellipse cx="166" cy="82" rx="14" ry="7" transform="rotate(-12 166 82)" fill="#0F172A" />}
          <path d="M98 62 L106 38 L120 60 Z" fill={mainFill} />
          <circle cx="182" cy="88" r="3" fill="#09131A" />
        </g>
      );
    case 'OCTOPUS':
    case 'KRAKEN':
      return (
        <g>
          <ellipse cx="120" cy="64" rx="34" ry="38" fill={mainFill} opacity="0.92" />
          <path d="M92 86 C70 98, 52 126, 32 132 C56 138, 82 118, 98 102" stroke={mainFill} strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M104 94 C90 116, 72 138, 58 148" stroke={mainFill} strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M120 96 C120 120, 114 140, 120 152" stroke={mainFill} strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M136 94 C150 116, 168 138, 182 148" stroke={mainFill} strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M148 86 C170 98, 188 126, 208 132 C184 138, 158 118, 142 102" stroke={mainFill} strokeWidth="9" strokeLinecap="round" fill="none" />
          <circle cx="106" cy="70" r="4.5" fill="#0B1318" />
          <circle cx="134" cy="70" r="4.5" fill="#0B1318" />
        </g>
      );
    case 'BILLFISH':
      return (
        <g>
          <path d="M22 98 L44 78 L38 102 L48 122 L22 104 Z" fill={mainFill} />
          <path d="M40 98 C72 80, 128 74, 174 88 L232 94 L174 102 C128 114, 72 112, 40 98 Z" fill={mainFill} opacity="0.94" />
          {cardId === 'sailfish' && <path d="M84 84 C94 34, 136 30, 154 84 Z" fill={shadowFill} opacity="0.82" />}
          {cardId === 'sawfish' && <path d="M174 90 L226 92 M186 86 L186 98 M196 86 L196 98 M206 87 L206 97 M216 88 L216 96" stroke="#FDE68A" strokeWidth="2.5" />}
          <circle cx="164" cy="91" r="3" fill="#09131A" />
        </g>
      );
    case 'AMMONITE':
      return (
        <g transform="translate(120, 88)">
          <circle cx="0" cy="0" r="46" fill={mainFill} opacity="0.9" />
          <path d="M0 0 m-38 0 a 38 38 0 1 0 76 0 a 28 28 0 1 0 -56 0 a 18 18 0 1 0 36 0 a 9 9 0 1 0 -18 0" fill="none" stroke={shadowFill} strokeWidth="4" />
          <path d="M36 16 C56 12, 72 24, 76 34 M34 26 C50 30, 62 42, 64 50" stroke={mainFill} strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'BIG_CAT':
    case 'WOLF':
    case 'WEREWOLF':
      return (
        <g>
          <path d="M42 134 C46 106, 66 86, 98 82 L144 74 C156 60, 166 48, 172 40 L178 54 L190 44 L190 62 C202 68, 208 78, 202 90 L184 96 L176 112 L180 140 L164 140 L158 112 L106 114 L98 140 L82 140 L86 112 L64 140 L48 140 Z" fill={mainFill} opacity="0.94" />
          {cardId === 'lion' && <circle cx="168" cy="74" r="24" fill={shadowFill} opacity="0.55" />}
          {cardId === 'saber_tooth_tiger' && (
            <>
              <path d="M190 88 L194 108 L186 90 Z" fill="#FFFBEB" />
              <path d="M182 88 L186 106 L178 90 Z" fill="#FFFBEB" />
            </>
          )}
          <circle cx="182" cy="70" r="3" fill="#0B1318" />
        </g>
      );
    case 'ELEPHANT':
    case 'RHINO':
      return (
        <g>
          <path d="M46 138 L46 86 C46 58, 86 48, 128 54 C158 58, 178 68, 186 86 C198 106, 198 128, 186 136 C178 140, 172 132, 174 122 C176 112, 174 102, 166 102 L162 140 L142 140 L140 112 L94 114 L90 140 L70 140 L68 112 L58 138 Z" fill={mainFill} opacity="0.93" />
          {archetype === 'ELEPHANT' ? (
            <path d="M174 96 C194 100, 212 92, 222 76 C210 100, 192 110, 170 104 Z" fill="#FFFBEB" />
          ) : (
            <path d="M184 78 L216 50 L194 86 Z" fill="#FFFBEB" />
          )}
          <circle cx="164" cy="76" r="3" fill="#0B1318" />
        </g>
      );
    case 'BEAR':
    case 'GORILLA':
    case 'MINOTAUR':
      return (
        <g>
          <path d="M54 140 C52 102, 72 68, 108 56 C126 42, 148 44, 162 60 C180 76, 192 106, 186 140 L164 140 L156 108 L138 140 L102 140 L86 108 L74 140 Z" fill={mainFill} opacity="0.93" />
          {archetype === 'MINOTAUR' && (
            <>
              <path d="M114 50 C96 34, 94 20, 108 16 C104 28, 108 38, 122 46 Z" fill="#FDE68A" />
              <path d="M152 50 C170 34, 172 20, 158 16 C162 28, 158 38, 144 46 Z" fill="#FDE68A" />
            </>
          )}
          <circle cx="128" cy="68" r="3" fill="#0B1318" />
          <circle cx="144" cy="68" r="3" fill="#0B1318" />
        </g>
      );
    case 'HIPPO':
      return (
        <g>
          <path d="M40 132 L42 90 C44 64, 86 58, 134 62 C164 64, 196 70, 202 92 C206 108, 192 120, 174 120 L168 140 L148 140 L144 118 L92 120 L88 140 L68 140 L64 116 L40 132 Z" fill={mainFill} opacity="0.93" />
          <circle cx="176" cy="80" r="3" fill="#0B1318" />
        </g>
      );
    case 'RAPTOR_BIRD':
    case 'CORVID':
    case 'SEABIRD':
      return (
        <g>
          <path d="M22 66 C56 50, 96 66, 114 82 C120 66, 132 52, 146 56 L166 62 L148 70 C166 64, 200 44, 222 52 C194 76, 162 94, 134 102 L126 134 L106 116 L84 136 L96 102 C68 96, 40 82, 22 66 Z" fill={mainFill} opacity="0.94" />
          <circle cx="144" cy="62" r="2.8" fill="#0B1318" />
        </g>
      );
    case 'OWL':
      return (
        <g>
          <path d="M88 44 L96 56 C112 52, 128 52, 144 56 L152 44 L154 66 C166 84, 162 118, 120 138 C78 118, 74 84, 86 66 Z" fill={mainFill} opacity="0.94" />
          <circle cx="106" cy="74" r="9" fill={shadowFill} />
          <circle cx="134" cy="74" r="9" fill={shadowFill} />
          <circle cx="106" cy="74" r="4" fill="#0B1318" />
          <circle cx="134" cy="74" r="4" fill="#0B1318" />
          <path d="M116 82 L124 82 L120 92 Z" fill="#F59E0B" />
        </g>
      );
    case 'FLIGHTLESS_BIRD':
      return (
        <g>
          <path d="M62 110 C68 82, 98 70, 124 76 C134 52, 136 34, 148 28 L174 34 L152 42 C146 62, 152 84, 142 104 L148 142 L134 142 L126 112 L106 142 L92 142 L100 112 C82 114, 68 118, 62 110 Z" fill={mainFill} opacity="0.93" />
          <circle cx="148" cy="34" r="2.5" fill="#0B1318" />
        </g>
      );
    case 'CROC':
    case 'LIZARD':
    case 'ANKYLO':
      return (
        <g>
          <path d="M16 108 C42 98, 72 90, 108 84 L162 82 L214 90 L216 100 L170 104 L166 126 L150 126 L146 108 L92 110 L86 126 L70 126 L74 108 L26 118 Z" fill={mainFill} opacity="0.93" />
          {archetype === 'ANKYLO' && <circle cx="22" cy="108" r="10" fill={shadowFill} />}
          <path d="M96 82 L106 72 L116 82 L126 72 L136 82 L146 72 L156 82" fill="none" stroke={shadowFill} strokeWidth="3.5" />
          <circle cx="192" cy="90" r="2.8" fill="#0B1318" />
        </g>
      );
    case 'SERPENT':
    case 'BASILISK':
      return (
        <g>
          <path d="M46 132 C86 138, 168 134, 178 112 C188 92, 92 98, 96 76 C100 54, 150 40, 168 54 L182 58 L164 68 C142 66, 120 72, 122 82 C126 94, 200 86, 196 116 C192 142, 108 148, 46 132 Z" fill={mainFill} opacity="0.93" />
          <circle cx="164" cy="56" r="2.8" fill="#0B1318" />
        </g>
      );
    case 'TURTLE':
      return (
        <g>
          <path d="M52 114 C56 64, 164 60, 172 112 Z" fill={shadowFill} opacity="0.88" />
          <path d="M48 114 L180 112 C192 104, 206 102, 214 110 C206 122, 186 122, 174 122 L166 138 L148 138 L144 122 L92 122 L86 138 L68 138 L64 122 Z" fill={mainFill} />
          <circle cx="200" cy="110" r="2.6" fill="#0B1318" />
        </g>
      );
    case 'TREX':
      return (
        <g>
          <path d="M24 114 L82 88 C94 64, 118 46, 146 38 L186 36 L190 54 L162 58 L184 66 L152 72 L138 96 L152 140 L132 140 L120 106 L98 140 L80 140 L92 104 L24 114 Z" fill={mainFill} opacity="0.95" />
          <circle cx="166" cy="44" r="3" fill="#0B1318" />
        </g>
      );
    case 'DRAGON':
    case 'HYDRA':
      return (
        <g>
          <path d="M24 54 C58 34, 98 44, 118 76 C126 52, 144 38, 166 34 L188 26 L176 46 L194 48 L174 60 C166 84, 160 108, 146 134 L126 134 L120 108 L94 134 L76 134 L88 100 C62 96, 36 82, 24 54 Z" fill={mainFill} opacity="0.95" />
          {archetype === 'HYDRA' && (
            <>
              <path d="M116 74 C110 46, 120 26, 136 20 L144 32 C132 42, 128 58, 130 74 Z" fill={shadowFill} />
              <path d="M132 76 C148 48, 174 36, 198 40 L188 54 C170 52, 152 62, 144 80 Z" fill={shadowFill} />
            </>
          )}
          <circle cx="168" cy="42" r="3" fill="#0B1318" />
        </g>
      );
    case 'PHOENIX':
    case 'SIMURGH':
    case 'GRIFFIN':
      return (
        <g>
          <path d="M18 46 C56 32, 92 52, 112 78 C122 50, 136 32, 152 24 L172 32 L152 44 C178 36, 206 32, 224 44 C196 68, 162 88, 136 102 C126 122, 114 140, 96 148 C102 126, 102 114, 96 104 C66 96, 34 78, 18 46 Z" fill={mainFill} opacity="0.95" />
          <path d="M108 104 C92 124, 72 140, 48 144 C70 130, 86 116, 98 98 Z" fill={shadowFill} opacity="0.85" />
          <circle cx="152" cy="36" r="2.8" fill="#0B1318" />
        </g>
      );
    case 'UNICORN':
      return (
        <g>
          <path d="M44 138 C52 104, 74 84, 110 78 C126 56, 140 36, 158 32 L176 48 L160 58 C158 76, 158 96, 150 112 L156 140 L140 140 L132 112 L94 114 L86 140 L70 140 L76 110 L56 138 Z" fill={mainFill} opacity="0.95" />
          <path d="M156 34 L188 10 L166 42 Z" fill="#FDE68A" />
          <circle cx="160" cy="44" r="2.8" fill="#0B1318" />
        </g>
      );
  }
}

export const CreatureArt: React.FC<CreatureArtProps> = ({ card, className = '' }) => {
  const [imgError, setImgError] = useState(false);
  const realm = REALM_META[card.realm];
  const rarity = RARITY_META[card.rarity];
  const archetype = getArchetype(card.id);

  if (card.customImageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <img
          src={card.customImageUrl}
          alt={card.nameFa}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 36%, ${realm.primaryHex} 0%, ${realm.secondaryHex} 68%, #040d09 100%)`,
      }}
    >
      <svg
        viewBox="0 0 240 160"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`glow-${card.id}`} cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor={rarity.colorHex} stopOpacity="0.34" />
            <stop offset="100%" stopColor={realm.secondaryHex} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Atmospheric realm aura */}
        <rect width="240" height="160" fill={`url(#glow-${card.id})`} />

        {/* Realm-specific environmental geometry */}
        {card.realm === 'AQUA_DOMINION' && (
          <g opacity="0.28" stroke={realm.accentHex} fill="none" strokeWidth="1.5">
            <path d="M0 124 Q 40 112, 80 124 T 160 124 T 240 124" />
            <path d="M0 138 Q 40 126, 80 138 T 160 138 T 240 138" />
            <circle cx="42" cy="36" r="4" />
            <circle cx="196" cy="48" r="6" />
          </g>
        )}

        {card.realm === 'TITAN_CLAN' && (
          <g opacity="0.24" fill={realm.accentHex}>
            <circle cx="120" cy="72" r="42" opacity="0.25" />
            <path d="M0 144 L44 114 L92 134 L148 110 L200 132 L240 118 L240 160 L0 160 Z" />
          </g>
        )}

        {card.realm === 'SKY_LEGION' && (
          <g opacity="0.26" stroke={realm.accentHex} fill="none" strokeWidth="1.4">
            <circle cx="120" cy="48" r="28" opacity="0.45" />
            <path d="M16 40 Q 70 28, 120 42" />
            <path d="M128 32 Q 178 20, 226 36" />
            <path d="M0 144 Q 60 124, 120 138 T 240 130 L240 160 L0 160 Z" fill={realm.accentHex} opacity="0.18" stroke="none" />
          </g>
        )}

        {card.realm === 'ANCIENT_ARMOR' && (
          <g opacity="0.25" fill={realm.accentHex}>
            <polygon points="120,18 168,46 168,104 120,132 72,104 72,46" fill="none" stroke={realm.accentHex} strokeWidth="1.5" />
            <path d="M0 146 L52 124 L98 140 L144 120 L196 138 L240 126 L240 160 L0 160 Z" />
          </g>
        )}

        {card.realm === 'MYTHIC_LEGENDS' && (
          <g opacity="0.35" stroke={rarity.colorHex} fill="none" strokeWidth="1.2">
            <circle cx="120" cy="80" r="56" strokeDasharray="5 4" />
            <circle cx="120" cy="80" r="44" />
            <polygon points="120,24 168,108 72,108" opacity="0.45" />
          </g>
        )}

        {/* Creature silhouette */}
        {renderCreatureSilhouette(archetype, card.id, realm.accentHex)}
      </svg>

      {/* Extinct Fossil Crest */}
      {card.isExtinct && (
        <div
          className="absolute top-2 left-2 flex items-center gap-1 rounded bg-black/65 px-1.5 py-0.5 text-[11px] font-bold text-amber-300 backdrop-blur-xs border border-amber-400/30"
          title="حیوان منقرض‌شده"
        >
          <span>†</span>
          <span>منقرض</span>
        </div>
      )}

      {/* Subtle rarity gleam for Epic & Legendary */}
      {(card.rarity === 'Legendary' || card.rarity === 'Epic') && (
        <div
          className="pointer-events-none absolute inset-0 opacity-25 mix-blend-screen"
          style={{
            background: `linear-gradient(115deg, transparent 20%, ${rarity.colorHex}44 50%, transparent 80%)`,
          }}
        />
      )}
    </div>
  );
};
