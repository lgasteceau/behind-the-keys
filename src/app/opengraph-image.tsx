import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { HARMONIC_COLORS } from "@/components/harmonicColors";

export const alt = "Behind the Keys — un accord de Do majeur annoté sur la planche du laboratoire.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const notes = [
  { name: "Do", x: 216, color: HARMONIC_COLORS.root },
  { name: "Mi", x: 504, color: HARMONIC_COLORS.third },
  { name: "Sol", x: 792, color: HARMONIC_COLORS.fifth },
];

export default async function OpenGraphImage() {
  const geist = await readFile(join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf"));

  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#f8f6f0", color: "#1f1d1a", fontFamily: "Geist" }}>
      <svg width="1200" height="630" style={{ position: "absolute", top: 0, left: 0 }}>
        {Array.from({ length: 49 }, (_, i) => {
          const x = 24 * (i + 1);
          return <path key={x} d={`M${x + 0.5} 0v630`} stroke="#1f1d1a" strokeOpacity={x % 120 === 0 ? 0.1 : 0.055} />;
        })}
        {Array.from({ length: 26 }, (_, i) => {
          const y = 24 * (i + 1);
          return <path key={y} d={`M0 ${y + 0.5}h1200`} stroke="#1f1d1a" strokeOpacity={y % 120 === 0 ? 0.1 : 0.055} />;
        })}
        <rect x="48.5" y="48.5" width="1103" height="533" fill="none" stroke="#d5cfc2" />
      </svg>

      <div style={{ position: "absolute", top: 99, left: 96, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ fontSize: 88, letterSpacing: "-3px", lineHeight: 1 }}>Behind the Keys</div>
        <div style={{ fontSize: 28, color: "#625d52" }}>Explore l’harmonie et l’improvisation au piano.</div>
      </div>

      <div style={{ position: "absolute", left: 96, top: 287, width: 1008, height: 238, display: "flex" }}>
        <svg width="1008" height="238" style={{ position: "absolute", top: 0, left: 0 }}>
          <rect x="0.5" y="0.5" width="1007" height="237" fill="#fffdf9" fillOpacity=".82" stroke="#d5cfc2" />
          <path d="M0 130.5h1008M216 130C216 28 504 28 504 130C504 28 792 28 792 130" fill="none" stroke="#81796b" />
          {notes.map(({ x, color, name }) => <circle key={name} cx={x} cy={130} r={13} fill={color} />)}
        </svg>
        {[["+4", 360], ["+3", 648]].map(([label, x]) => (
          <div key={label} style={{ position: "absolute", left: Number(x) - 32, top: 34, width: 64, height: 40, display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #81796b", background: "#f8f6f0", fontSize: 23 }}>{label}</div>
        ))}
        {notes.map(({ x, name }) => (
          <div key={name} style={{ position: "absolute", left: x - 40, top: 157, width: 80, display: "flex", justifyContent: "center", fontSize: 29 }}>{name}</div>
        ))}
      </div>
    </div>,
    { ...size, fonts: [{ name: "Geist", data: geist, weight: 600, style: "normal" }] },
  );
}
