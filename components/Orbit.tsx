export default function Orbit() {
  return (
    <svg aria-hidden="true" viewBox="0 0 700 560" className="orbit">
      <defs>
        <linearGradient id="wire" x2="1" y2="1">
          <stop stopColor="#ffbd72" />
          <stop offset=".35" stopColor="#ff7600" />
          <stop offset=".75" stopColor="#cb3700" />
          <stop offset="1" stopColor="#ff9c32" />
        </linearGradient>
      </defs>
      <g
        transform="translate(350 280) rotate(-26)"
        stroke="url(#wire)"
        fill="none"
        strokeWidth=".85"
      >
        {Array.from({ length: 132 }, (_, i) => {
          let a = (i * Math.PI) / 66;
          return (
            <ellipse
              key={i}
              cx={190 * Math.cos(a)}
              cy={104 * Math.sin(a)}
              rx={115 + 28 * Math.cos(3 * a)}
              ry={85 + 32 * Math.sin(2 * a)}
              transform={`rotate(${(i * 360) / 132} ${190 * Math.cos(a)} ${104 * Math.sin(a)})`}
            />
          );
        })}
      </g>
    </svg>
  );
}
