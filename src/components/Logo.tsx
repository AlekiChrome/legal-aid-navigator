/**
 * The signpost mark: two signs pointing different ways, with the one that
 * leads to the right place highlighted. "inverse" is for dark backgrounds.
 */
export function Logo({ size = 38, inverse = false }: { size?: number; inverse?: boolean }) {
  const bg = inverse ? "#ffffff" : "#1f5c4a";
  const fg = inverse ? "#1f5c4a" : "#ffffff";
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <rect width="48" height="48" rx="13" fill={bg} />
      <rect x="22.4" y="8" width="3.2" height="33" rx="1.6" fill={fg} />
      <path fill="#e8a33d" d="M13 12h20.5l5 4.5-5 4.5H13a1.5 1.5 0 0 1-1.5-1.5v-6A1.5 1.5 0 0 1 13 12z" />
      <path fill={fg} d="M35 24H14.5l-5 4.5 5 4.5H35a1.5 1.5 0 0 0 1.5-1.5v-6A1.5 1.5 0 0 0 35 24z" />
      <rect x="17" y="40" width="14" height="3" rx="1.5" fill={fg} />
    </svg>
  );
}
