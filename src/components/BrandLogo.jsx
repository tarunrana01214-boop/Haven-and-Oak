export default function BrandLogo({ light = false, size = 'header' }) {
  const outerFill = light ? '#F4F2EC' : '#31574E';
  const innerFill = light ? '#243B42' : '#FFFDF9';
  const dotFill = light ? '#D2BD8C' : '#B9A477';
  const lineStroke = light ? '#9DB7A6' : '#7E9888';

  return (
    <span className={`brand-lockup brand-lockup-${size} ${light ? 'is-light' : ''}`}>
      <svg
        className="brand-emblem"
        viewBox="0 0 64 56"
        fill="none"
        aria-hidden="true"
      >
        <path d="M8 52V28a24 24 0 0 1 48 0v24H8Z" fill={outerFill} />
        <path d="M16.5 52V28.5a15.5 15.5 0 0 1 31 0V52h-31Z" fill={innerFill} />
        <circle cx="32" cy="24" r="4" fill={dotFill} />
        <path d="M23 39h18M26.5 45h11" stroke={lineStroke} strokeWidth="2.3" strokeLinecap="round" />
        <path d="M5 52h54" stroke={outerFill} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span className="brand-wording">
        <strong className="brand-name">HAVEN & OAK</strong>
      </span>
    </span>
  );
}
