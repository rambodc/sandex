export function GrainDiagram({ className = "grain" }: { className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <svg viewBox="0 0 320 80">
        <defs>
          <radialGradient id="g1" cx=".35" cy=".3" r=".8">
            <stop offset="0" stopColor="#d9c29c" />
            <stop offset="1" stopColor="#6e5a40" />
          </radialGradient>
          <linearGradient id="bt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3a2412" />
            <stop offset="1" stopColor="#120b06" />
          </linearGradient>
          <clipPath id="cp">
            <rect x="0" y="4" width="150" height="72" rx="12" />
          </clipPath>
        </defs>
        <g clipPath="url(#cp)">
          <rect x="0" y="4" width="150" height="72" fill="url(#bt)" />
          <circle cx="16" cy="18" r="13.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="16" cy="18" rx="12" ry="10.56" fill="url(#g1)" />
          <circle cx="41" cy="15" r="12.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="41" cy="15" rx="11" ry="9.68" fill="url(#g1)" />
          <circle cx="66" cy="19" r="14.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="66" cy="19" rx="13" ry="11.44" fill="url(#g1)" />
          <circle cx="92" cy="16" r="12.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="92" cy="16" rx="11" ry="9.68" fill="url(#g1)" />
          <circle cx="116" cy="20" r="13.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="116" cy="20" rx="12" ry="10.56" fill="url(#g1)" />
          <circle cx="139" cy="17" r="10.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="139" cy="17" rx="9" ry="7.92" fill="url(#g1)" />
          <circle cx="27" cy="42" r="13.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="27" cy="42" rx="12" ry="10.56" fill="url(#g1)" />
          <circle cx="53" cy="43" r="14.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="53" cy="43" rx="13" ry="11.44" fill="url(#g1)" />
          <circle cx="80" cy="42" r="12.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="80" cy="42" rx="11" ry="9.68" fill="url(#g1)" />
          <circle cx="104" cy="44" r="14.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="104" cy="44" rx="13" ry="11.44" fill="url(#g1)" />
          <circle cx="131" cy="42" r="13.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="131" cy="42" rx="12" ry="10.56" fill="url(#g1)" />
          <circle cx="10" cy="58" r="9.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="10" cy="58" rx="8" ry="7.04" fill="url(#g1)" />
          <circle cx="40" cy="63" r="7.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="40" cy="63" rx="6" ry="5.28" fill="url(#g1)" />
          <circle cx="68" cy="62" r="8.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="68" cy="62" rx="7" ry="6.16" fill="url(#g1)" />
          <circle cx="92" cy="63" r="7.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="92" cy="63" rx="6" ry="5.28" fill="url(#g1)" />
          <circle cx="120" cy="63" r="7.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="120" cy="63" rx="6" ry="5.28" fill="url(#g1)" />
          <circle cx="143" cy="60" r="7.6" fill="#4f7fa6" opacity=".75" />
          <ellipse cx="143" cy="60" rx="6" ry="5.28" fill="url(#g1)" />
        </g>
        <rect
          x=".5"
          y="4.5"
          width="149"
          height="71"
          rx="12"
          fill="none"
          stroke="rgba(255,255,255,.12)"
        />
        <g fontSize="12" fill="rgba(241,238,232,.75)" fontFamily="Inter Tight">
          <circle cx="170" cy="18" r="4" fill="#cbb08a" />
          <text x="182" y="22">
            Sand grains
          </text>
          <circle cx="170" cy="40" r="4" fill="#5d8fb8" />
          <text x="182" y="44">
            Water and clay
          </text>
          <circle cx="170" cy="62" r="4" fill="#3a2412" stroke="#c98a4e" />
          <text x="182" y="66">
            Bitumen in between
          </text>
        </g>
      </svg>
    </div>
  );
}
