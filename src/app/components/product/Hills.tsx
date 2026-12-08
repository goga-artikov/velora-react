/**
 * Hero uchun yashil adirlar manzarasi (SVG).
 * Tumanli osmon, uch qatlam adir, ustida film grain.
 * hill-far / hill-mid / hill-near klasslari — Hero'dagi GSAP animatsiyasi uchun.
 */
export default function Hills({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7f8f84" />
          <stop offset="0.45" stopColor="#a9b3a8" />
          <stop offset="0.7" stopColor="#c3c8bd" />
        </linearGradient>
        <linearGradient id="hill-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6e8670" />
          <stop offset="1" stopColor="#4a6650" />
        </linearGradient>
        <linearGradient id="hill-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b7a5d" />
          <stop offset="0.5" stopColor="#3b5a42" />
          <stop offset="1" stopColor="#26402e" />
        </linearGradient>
        <linearGradient id="hill-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3f6247" />
          <stop offset="0.35" stopColor="#24402c" />
          <stop offset="1" stopColor="#0f1f15" />
        </linearGradient>
        {/* adir tepalaridagi yorug'lik */}
        <linearGradient id="rim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d8e2c9" stopOpacity="0" />
          <stop offset="0.35" stopColor="#d8e2c9" stopOpacity="0.55" />
          <stop offset="0.7" stopColor="#d8e2c9" stopOpacity="0.15" />
          <stop offset="1" stopColor="#d8e2c9" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c1710" stopOpacity="0" />
          <stop offset="1" stopColor="#0c1710" stopOpacity="0.55" />
        </linearGradient>
        <filter id="haze" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      <rect width="1440" height="900" fill="url(#sky)" />

      {/* uzoq adirlar (tuman ichida) */}
      <g className="hill-far">
      <path
        filter="url(#haze)"
        fill="url(#hill-far)"
        opacity="0.75"
        d="M0 330 C 220 250, 420 300, 620 270 C 860 232, 1060 300, 1240 262 C 1340 242, 1400 250, 1440 258 L1440 900 L0 900 Z"
      />
      </g>
      {/* o'rta adirlar */}
      <g className="hill-mid">
      <path
        fill="url(#hill-mid)"
        d="M0 420 C 180 360, 360 352, 560 392 C 760 432, 900 372, 1080 352 C 1240 334, 1360 372, 1440 396 L1440 900 L0 900 Z"
      />
      <path
        fill="none"
        stroke="url(#rim)"
        strokeWidth="3"
        d="M0 420 C 180 360, 360 352, 560 392 C 760 432, 900 372, 1080 352 C 1240 334, 1360 372, 1440 396"
      />
      </g>
      {/* yaqin adirlar */}
      <g className="hill-near">
      <path
        fill="url(#hill-near)"
        d="M0 560 C 240 470, 470 492, 700 540 C 930 588, 1130 500, 1440 520 L1440 900 L0 900 Z"
      />
      <path
        fill="none"
        stroke="url(#rim)"
        strokeWidth="2"
        opacity="0.7"
        d="M0 560 C 240 470, 470 492, 700 540 C 930 588, 1130 500, 1440 520"
      />
      </g>
      {/* pastki qorong'ulik (yumshoq o'tish) */}
      <rect y="480" width="1440" height="420" fill="url(#fade)" />
    </svg>
  );
}
