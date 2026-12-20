export function SkyBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Top-left fluffy cloud */}
      <svg
        viewBox="0 0 180 96"
        className="animate-float-slow absolute top-14 -left-8 w-44 text-white/75 sm:left-6 sm:w-52"
        fill="currentColor"
      >
        <path d="M40 78h104c18 0 32-12 32-28s-13-27-30-28c-5-14-18-22-34-22-18 0-33 11-37 28-2 0-4-1-6-1-17 0-30 12-30 27 0 14 11 24 26 24z" />
      </svg>

      {/* Top-right pastel ribbon bow */}
      <svg
        viewBox="0 0 120 84"
        className="animate-float-soft absolute top-24 right-4 w-20 text-[#ffb7d5]/70 sm:right-14 sm:w-28"
        style={{ animationDelay: '0.9s' }}
        fill="none"
      >
        <path
          d="M60 40C45 14 16 14 18 36c2 18 28 22 42 8 14 14 40 10 42-8 2-22-27-22-42 4z"
          fill="currentColor"
        />
        <path
          d="M56 44L38 76M64 44L82 76"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle cx="60" cy="41" r="10" fill="#ec649f" fillOpacity="0.65" />
      </svg>

      {/* Bottom-left pastel cloud & star */}
      <svg
        viewBox="0 0 160 88"
        className="animate-float-soft absolute -bottom-2 left-4 w-40 text-white/70 sm:left-14 sm:w-56"
        style={{ animationDelay: '1.6s' }}
        fill="currentColor"
      >
        <path d="M36 74h92c16 0 28-11 28-25s-11-24-26-25c-4-12-16-20-30-20-16 0-29 10-33 25-2 0-4-1-6-1-15 0-27 11-27 24 0 13 10 22 24 22z" />
      </svg>

      {/* Bottom-right soft sparkle star */}
      <svg
        viewBox="0 0 64 64"
        className="animate-float-slow absolute right-8 bottom-16 w-10 text-[#7ec8e3]/65 sm:right-24 sm:w-14"
        style={{ animationDelay: '2.1s' }}
        fill="currentColor"
      >
        <path d="M32 4c2 17 11 26 28 28-17 2-26 11-28 28-2-17-11-26-28-28 17-2 26-11 28-28z" />
      </svg>

      {/* Tiny upper-center star */}
      <svg
        viewBox="0 0 40 40"
        className="animate-float-soft absolute top-32 left-1/4 hidden w-6 text-[#ffd466]/80 md:block"
        style={{ animationDelay: '0.4s' }}
        fill="currentColor"
      >
        <path d="M20 2c1.5 11 7 16.5 18 18-11 1.5-16.5 7-18 18-1.5-11-7-16.5-18-18 11-1.5 16.5-7 18-18z" />
      </svg>

      {/* Tiny right-lower star */}
      <svg
        viewBox="0 0 40 40"
        className="animate-float-soft absolute right-1/4 bottom-28 hidden w-7 text-[#ffb7d5]/75 lg:block"
        style={{ animationDelay: '1.2s' }}
        fill="currentColor"
      >
        <path d="M20 2c1.5 11 7 16.5 18 18-11 1.5-16.5 7-18 18-1.5-11-7-16.5-18-18 11-1.5 16.5-7 18-18z" />
      </svg>
    </div>
  );
}
