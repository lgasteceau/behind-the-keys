export function PianoMark({ size }: { size: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 50 50">
      <rect width="50" height="50" rx="12" fill="#18181B" />
      <g transform="translate(10 10)" fill="none" stroke="#FFFFFF" strokeWidth="1.8">
        <rect x="2.5" y="5.5" width="25" height="19" rx="2" />
        <path d="M9 6v18m6-18v18m6-18v18" />
        <path d="M9 6v9m12-9v9" strokeWidth="4" />
      </g>
    </svg>
  );
}
