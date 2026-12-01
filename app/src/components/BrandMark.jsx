import { useId } from "react";

// Brand mark, also used as the favicon (public/favicon.svg).
const DARK = {"B": "#EE7F3B", "E": "#FBF6EF"};
const LIGHT = {"B": "#EE7F3B", "E": "#FBF6EF"};

export default function BrandMark({ light, className = "h-9 w-9" }) {
  const c = light ? LIGHT : DARK;
  const id = `m${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} aria-hidden="true">
<path d="M12 26L10.5 7l11.5 9z M52 26l1.5-19L42 16z" fill={c.B} />
<path d="M32 8L58 30v28H6V30z" fill={c.B} strokeLinejoin="round" />
<circle cx="24.5" cy="33" r="2.8" fill={c.E} />
<circle cx="39.5" cy="33" r="2.8" fill={c.E} />
<path d="M29.4 38.6h5.2L32 41.4z" fill={c.E} />
<path d="M24 58V49a8 8 0 0 1 16 0v9z" fill={c.E} />
    </svg>
  );
}
