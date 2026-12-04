import { ImageResponse } from "next/og";

export function pianoIcon(size: { width: number; height: number }) {
  const paper = "#F8F9FA";
  const ink = "#18181B";

  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: paper }}>
      <svg width={size.width} height={size.height} viewBox="0 0 512 512">
        <rect x="64" y="64" width="384" height="384" rx="28" fill="none" stroke={ink} strokeWidth="4" />
        <rect x="116" y="156" width="280" height="200" rx="5" fill="#FFFFFF" />
        <rect x="276" y="156" width="40" height="200" fill="#2563EB" />
        <path d="M156 156v200m40-200v200m40-200v200m40-200v200m40-200v200m40-200v200" fill="none" stroke={ink} strokeWidth="4" />
        <path d="M141 156h26v119h-26zM185 156h26v119h-26zM262 156h26v119h-26zM303 156h26v119h-26zM345 156h26v119h-26z" fill={ink} />
        <rect x="116" y="156" width="280" height="200" rx="5" fill="none" stroke={ink} strokeWidth="4" />
      </svg>
    </div>,
    size,
  );
}
