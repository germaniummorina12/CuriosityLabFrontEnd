const PATHS = {
  plus: 'M8 2v12M2 8h12',
  trash: 'M3 4h10M6.5 4V2.5h3V4M4 4l.6 9.5a1 1 0 0 0 1 .9h4.8a1 1 0 0 0 1-.9L12 4',
  pencil: 'M10.5 2.5l3 3L5 14H2v-3l8.5-8.5Z',
  close: 'M3 3l10 10M13 3L3 13',
  search: 'M7 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm4.2-1.3 3.3 3.3',
  chevronRight: 'M6 3l5 5-5 5',
  chevronDown: 'M3 6l5 5 5-5',
  check: 'M3 8.5l3.5 3.5L13 4',
  arrowRight: 'M3 8h10M9 4l4 4-4 4',
  bench: 'M2 7h12M4 7V3h8v4M3 7v6M13 7v6',
  refresh: 'M3 8a5 5 0 0 1 8.5-3.5M13 8a5 5 0 0 1-8.5 3.5M11 2v3h-3M5 14v-3h3',
};

export default function Icon({ name, size = 14, className = '' }) {
  const d = PATHS[name];
  if (!d) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
