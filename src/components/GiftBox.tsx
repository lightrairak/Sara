interface GiftBoxProps {
  isOpen: boolean;
  isShaking: boolean;
}

export function GiftBox({ isOpen, isShaking }: GiftBoxProps) {
  return (
    <div
      className={`mx-auto flex h-48 w-48 items-center justify-center sm:h-52 sm:w-52 ${
        isShaking ? 'animate-gift-shake' : isOpen ? '' : 'animate-float-soft'
      }`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 220 210"
        className="h-full w-full overflow-visible drop-shadow-[0_14px_24px_rgba(74,144,226,0.2)]"
      >
        {/* Ground shadow */}
        <ellipse cx="110" cy="186" rx="72" ry="11" fill="#cbe7f6" opacity="0.7" />

        {/* Sparkle stars rising when opened */}
        {isOpen && (
          <g className="animate-page-enter">
            <path
              d="M110 18c1.5 10 6.5 15 16.5 16.5-10 1.5-15 6.5-16.5 16.5-1.5-10-6.5-15-16.5-16.5 10-1.5 15-6.5 16.5-16.5z"
              fill="#ffd466"
            />
            <path
              d="M62 40c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10z"
              fill="#ec649f"
            />
            <path
              d="M162 42c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10z"
              fill="#5ab3dc"
            />
          </g>
        )}

        {/* Gift box base */}
        <rect
          x="44"
          y="96"
          width="132"
          height="86"
          rx="14"
          fill="#c4eafb"
          stroke="#6ebee0"
          strokeWidth="3"
        />
        {/* Vertical ribbon on base */}
        <rect x="96" y="96" width="28" height="86" fill="#ffa9ce" />
        <line x1="96" y1="96" x2="96" y2="182" stroke="#ec649f" strokeWidth="1.5" opacity="0.45" />
        <line x1="124" y1="96" x2="124" y2="182" stroke="#ec649f" strokeWidth="1.5" opacity="0.45" />

        {/* Gift lid (pops open on unlock) */}
        <g className={isOpen ? 'animate-lid-pop' : ''}>
          <rect
            x="34"
            y="68"
            width="152"
            height="34"
            rx="10"
            fill="#e4f6ff"
            stroke="#6ebee0"
            strokeWidth="3"
          />
          <rect x="96" y="68" width="28" height="34" fill="#ffb7d5" />
          {/* Bow loops */}
          <path
            d="M110 68C94 34 62 34 66 56c3 15 26 17 44 12z"
            fill="#f281b4"
            stroke="#d94885"
            strokeWidth="2"
          />
          <path
            d="M110 68c16-34 48-34 44-12-3 15-26 17-44 12z"
            fill="#f281b4"
            stroke="#d94885"
            strokeWidth="2"
          />
          <circle cx="110" cy="64" r="10" fill="#ffd1e5" stroke="#d94885" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}
