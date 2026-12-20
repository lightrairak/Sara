interface BirthdayCakeProps {
  candlesBlown: boolean;
  onBlow: () => void;
}

export function BirthdayCake({ candlesBlown, onBlow }: BirthdayCakeProps) {
  return (
    <button
      type="button"
      onClick={() => {
        if (!candlesBlown) onBlow();
      }}
      disabled={candlesBlown}
      aria-label={
        candlesBlown
          ? 'เทียนวันเกิดครบรอบ 20 ปีดับแล้ว'
          : 'กดที่เค้กเพื่อเป่าเทียนวันเกิดครบรอบ 20 ปี'
      }
      className={`group relative mx-auto flex h-[280px] w-[280px] items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3d84cf] sm:h-[310px] sm:w-[310px] ${
        candlesBlown ? 'cursor-default' : 'cursor-pointer'
      }`}
    >
      {/* Soft radial glow halo */}
      <span
        aria-hidden="true"
        className={`absolute inset-4 rounded-full transition-opacity duration-500 ${
          candlesBlown
            ? 'bg-radial from-[#e5f5fd] via-[#f7fcff] to-transparent opacity-80'
            : 'bg-radial from-[#fff5cc]/75 via-[#ffeef6]/55 to-transparent opacity-95 group-hover:opacity-100'
        }`}
      />

      <svg
        viewBox="0 0 320 300"
        className="relative z-10 h-full w-full overflow-visible drop-shadow-[0_14px_22px_rgba(74,144,226,0.16)]"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cakeBottomGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bce7fb" />
            <stop offset="100%" stopColor="#8fd1f0" />
          </linearGradient>
          <linearGradient id="cakeTopGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#f0f8ff" />
          </linearGradient>
          <linearGradient id="icingPinkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffd1e5" />
            <stop offset="100%" stopColor="#ffa9ce" />
          </linearGradient>
          <radialGradient id="flameGlowGrad" cx="50%" cy="62%" r="55%">
            <stop offset="0%" stopColor="#fffef0" />
            <stop offset="42%" stopColor="#ffd75a" />
            <stop offset="85%" stopColor="#ff8e3c" />
            <stop offset="100%" stopColor="#ff6b2c" stopOpacity="0" />
          </radialGradient>
          <pattern
            id="candleStripe"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <rect width="10" height="10" fill="#ffffff" />
            <rect width="5" height="10" fill="#7ec8e3" />
          </pattern>
        </defs>

        {/* Scalloped porcelain cake plate */}
        <ellipse cx="160" cy="260" rx="126" ry="18" fill="#dbeff9" />
        <ellipse cx="160" cy="254" rx="122" ry="16" fill="#ffffff" stroke="#a6d8ef" strokeWidth="2.5" />
        <ellipse cx="160" cy="253" rx="102" ry="11" fill="#f3fafe" />

        {/* Bottom cake tier */}
        <rect
          x="64"
          y="182"
          width="192"
          height="70"
          rx="18"
          fill="url(#cakeBottomGrad)"
          stroke="#6ebee0"
          strokeWidth="3"
        />
        {/* Bottom tier scalloped blush icing */}
        <path
          d="M65 194c0-7 6-12 14-12h162c8 0 14 5 14 12v7c-6 8-17 11-26 3-7 9-20 9-28 0-8 10-21 10-30 1-8 9-22 9-30 0-8 9-21 9-29-1-9 9-21 8-28-1-8 8-19 5-19-2v-7z"
          fill="url(#icingPinkGrad)"
        />
        {/* Tiny cream pearls along bottom edge */}
        {[82, 104, 126, 148, 170, 192, 214, 236].map((cx) => (
          <circle key={cx} cx={cx} cy="249" r="5" fill="#ffffff" stroke="#8fd1f0" strokeWidth="1.5" />
        ))}

        {/* Small bow on bottom cake front */}
        <g transform="translate(160 227)">
          <path d="M0 0c-10-11-24-9-22 2 2 9 14 10 22 2 8 8 20 7 22-2 2-11-12-13-22-2z" fill="#ec649f" />
          <circle cx="0" cy="2" r="4.5" fill="#ffd1e5" />
        </g>

        {/* Top cake tier */}
        <rect
          x="96"
          y="120"
          width="128"
          height="64"
          rx="16"
          fill="url(#cakeTopGrad)"
          stroke="#ffa9ce"
          strokeWidth="3"
        />
        {/* Top tier sky-blue icing drips */}
        <path
          d="M97 132c0-7 6-12 13-12h100c7 0 13 5 13 12v6c-5 8-15 9-22 2-6 9-17 9-24 0-7 9-19 9-26 0-7 9-18 9-25 0-7 9-18 8-24-1-3 2-5 1-5-2v-5z"
          fill="#a9ddf5"
        />

        {/* Decorative strawberries */}
        <g transform="translate(103 128)">
          <path d="M0 4c-5-8 2-14 7-10 5-4 12 2 7 10-3 5-5 7-7 7s-4-2-7-7z" fill="#ec649f" />
          <path d="M3-5l4-3 4 3-4 1z" fill="#5fb389" />
          <circle cx="5" cy="1" r="1" fill="#fff0f6" />
          <circle cx="9" cy="3" r="1" fill="#fff0f6" />
        </g>
        <g transform="translate(204 128)">
          <path d="M0 4c-5-8 2-14 7-10 5-4 12 2 7 10-3 5-5 7-7 7s-4-2-7-7z" fill="#ec649f" />
          <path d="M3-5l4-3 4 3-4 1z" fill="#5fb389" />
          <circle cx="5" cy="1" r="1" fill="#fff0f6" />
          <circle cx="9" cy="3" r="1" fill="#fff0f6" />
        </g>

        {/* Left striped candle */}
        <g transform="translate(115 72)">
          <rect
            x="0"
            y="8"
            width="12"
            height="42"
            rx="4"
            fill="url(#candleStripe)"
            stroke="#4a90e2"
            strokeWidth="1.5"
          />
          <line x1="6" y1="8" x2="6" y2="1" stroke="#4a5f70" strokeWidth="2" strokeLinecap="round" />
          {!candlesBlown ? (
            <g className="animate-flame">
              <ellipse cx="6" cy="-11" rx="9" ry="15" fill="url(#flameGlowGrad)" />
              <path
                d="M6-22c4 5 6 9 6 12a6 6 0 1 1-12 0c0-3 2-7 6-12z"
                fill="#ffb638"
              />
              <path
                d="M6-16c2 3 3 5 3 7a3 3 0 1 1-6 0c0-2 1-4 3-7z"
                fill="#fffce8"
              />
            </g>
          ) : (
            <g className="animate-smoke">
              <path
                d="M6 0c-4-7 6-13 0-20s-2-11 2-16"
                fill="none"
                stroke="#9bb5c7"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          )}
        </g>

        {/* Right striped candle */}
        <g transform="translate(193 72)">
          <rect
            x="0"
            y="8"
            width="12"
            height="42"
            rx="4"
            fill="url(#candleStripe)"
            stroke="#4a90e2"
            strokeWidth="1.5"
          />
          <line x1="6" y1="8" x2="6" y2="1" stroke="#4a5f70" strokeWidth="2" strokeLinecap="round" />
          {!candlesBlown ? (
            <g className="animate-flame" style={{ animationDelay: '0.18s' }}>
              <ellipse cx="6" cy="-11" rx="9" ry="15" fill="url(#flameGlowGrad)" />
              <path
                d="M6-22c4 5 6 9 6 12a6 6 0 1 1-12 0c0-3 2-7 6-12z"
                fill="#ffb638"
              />
              <path
                d="M6-16c2 3 3 5 3 7a3 3 0 1 1-6 0c0-2 1-4 3-7z"
                fill="#fffce8"
              />
            </g>
          ) : (
            <g className="animate-smoke" style={{ animationDelay: '0.12s' }}>
              <path
                d="M6 0c5-7-5-13 1-20s3-11-1-16"
                fill="none"
                stroke="#9bb5c7"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          )}
        </g>

        {/* Center "20" candle centerpiece */}
        <g transform="translate(160 112)">
          <rect x="-15" y="-4" width="3" height="14" rx="1.5" fill="#d94885" />
          <rect x="12" y="-4" width="3" height="14" rx="1.5" fill="#d94885" />
          <text
            x="0"
            y="-4"
            textAnchor="middle"
            fontFamily="Mali, sans-serif"
            fontWeight="700"
            fontSize="44"
            fill="#ec649f"
            stroke="#ffffff"
            strokeWidth="5"
            paintOrder="stroke"
          >
            20
          </text>
          <line x1="0" y1="-39" x2="0" y2="-45" stroke="#4a5f70" strokeWidth="2" strokeLinecap="round" />
          {!candlesBlown && (
            <g className="animate-flame" style={{ animationDelay: '0.09s' }}>
              <ellipse cx="0" cy="-57" rx="7" ry="11" fill="url(#flameGlowGrad)" />
              <path
                d="M0-66c3 4 4.5 7 4.5 9.5a4.5 4.5 0 1 1-9 0c0-2.5 1.5-5.5 4.5-9.5z"
                fill="#ffb638"
              />
              <path
                d="M0-61c1.5 2 2.2 3.5 2.2 5a2.2 2.2 0 1 1-4.4 0c0-1.5.7-3 2.2-5z"
                fill="#fffce8"
              />
            </g>
          )}
        </g>
      </svg>
    </button>
  );
}
