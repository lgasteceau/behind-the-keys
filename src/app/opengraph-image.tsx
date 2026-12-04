import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { HARMONIC_COLORS } from "@/components/harmonicColors";

export const alt = "Behind the Keys — a piano keyboard highlighting the C major chord and its intervals.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ink = "#18181B";
const secondary = "#52525B";
const paper = "#F8F9FA";
const gridLine = "#E4E4E7";
const frame = "#D4D4D8";
const mono = "Geist Mono";

const keys = [
  { note: "C", color: HARMONIC_COLORS.root },
  { note: "D" },
  { note: "E", color: HARMONIC_COLORS.third },
  { note: "F" },
  { note: "G", color: HARMONIC_COLORS.fifth },
  { note: "A" },
  { note: "B" },
];
const keyWidth = 58;
const keyboardWidth = keys.length * keyWidth;
const keyboardTop = 137;
const diagramHeight = 326;
const keyCenter = (index: number) => (index + 0.5) * keyWidth;
const intervals = [
  { from: 0, to: 2, label: "+4" },
  { from: 2, to: 4, label: "+3" },
];

function ChordDiagram() {
  return (
    <div style={{ display: "flex", position: "relative", width: keyboardWidth, height: diagramHeight }}>
      <svg width={keyboardWidth} height={diagramHeight} viewBox={`0 0 ${keyboardWidth} ${diagramHeight}`} style={{ position: "absolute", top: 0, left: 0 }}>
        {intervals.map(({ from, to }) => (
          <path
            key={from}
            d={`M${keyCenter(from)} ${keyboardTop} V112 C${keyCenter(from)} 30 ${keyCenter(to)} 30 ${keyCenter(to)} 112 V${keyboardTop}`}
            fill="none"
            stroke={secondary}
            strokeWidth="2"
          />
        ))}
        {keys.map(({ note, color }, index) => (
          <rect
            key={note}
            x={index * keyWidth + 0.75}
            y={keyboardTop}
            width={keyWidth - 1.5}
            height="188"
            rx="4"
            fill={color ?? "#FFFFFF"}
            stroke={color ?? "#A1A1AA"}
            strokeWidth="1.5"
          />
        ))}
        {[1, 2, 4, 5, 6].map((boundary) => (
          <rect key={boundary} x={boundary * keyWidth - 15} y={keyboardTop} width="30" height="112" rx="3" fill={ink} />
        ))}
      </svg>
      {intervals.map(({ from, to, label }) => (
        <div
          key={label}
          style={{
            position: "absolute", left: (keyCenter(from) + keyCenter(to)) / 2 - 25,
            top: 32, width: 50, height: 36, display: "flex", alignItems: "center",
            justifyContent: "center", border: `1px solid ${secondary}`, borderRadius: 6,
            background: paper, fontFamily: mono, fontSize: 20,
          }}
        >
          {label}
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, bottom: 17, display: "flex", fontFamily: mono, fontSize: 24 }}>
        {keys.map(({ note, color }) => (
          <span key={note} style={{ display: "flex", width: keyWidth, justifyContent: "center", color: color ? "#FFFFFF" : secondary }}>
            {note}
          </span>
        ))}
      </div>
    </div>
  );
}

export default async function OpenGraphImage() {
  const fontsPath = join(process.cwd(), "node_modules/geist/dist/fonts");
  const [regular, bold, monoRegular] = await Promise.all([
    readFile(join(fontsPath, "geist-sans/Geist-Regular.ttf")),
    readFile(join(fontsPath, "geist-sans/Geist-Bold.ttf")),
    readFile(join(fontsPath, "geist-mono/GeistMono-Regular.ttf")),
  ]);

  return new ImageResponse(
    <div
      style={{
        display: "flex", width: "100%", height: "100%", backgroundColor: paper, color: ink,
        fontFamily: "Geist", padding: 32,
        backgroundImage: `linear-gradient(to right, ${gridLine} 1px, transparent 1px), linear-gradient(to bottom, ${gridLine} 1px, transparent 1px)`,
        backgroundSize: "24px 24px",
      }}
    >
      <div style={{ display: "flex", width: "100%", height: "100%", border: `1px solid ${frame}`, padding: 32 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "55%", paddingRight: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 50, height: 50, borderRadius: 12, background: ink }}>
              <svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#FFFFFF" strokeWidth="1.8">
                <rect x="2.5" y="5.5" width="25" height="19" rx="2" />
                <path d="M9 6v18m6-18v18m6-18v18" />
                <path d="M9 6v9m12-9v9" strokeWidth="4" />
              </svg>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.7px", lineHeight: 1 }}>Behind the Keys</div>
              <div style={{ fontFamily: mono, fontSize: 13, letterSpacing: "1.1px", color: secondary }}>LISTEN · SEE · IMPROVISE</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", flexDirection: "column", fontSize: 66, fontWeight: 700, letterSpacing: "-3.6px", lineHeight: 1.01 }}>
              <span>See the harmony</span>
              <span>behind the notes</span>
            </div>
            <div style={{ fontSize: 25, lineHeight: 1.3, color: secondary, maxWidth: 490 }}>
              Interactive piano lessons to understand chords, intervals, voice leading and improvisation.
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              {["10 LESSONS", "LIVE ANALYZER", "GRAND PIANO"].map((label) => (
                <span key={label} style={{ border: "1px solid #A1A1AA", borderRadius: 999, background: paper, padding: "8px 13px", fontFamily: mono, fontSize: 14 }}>
                  {label}
                </span>
              ))}
            </div>
          </div>
          <div style={{ fontFamily: mono, fontSize: 15, color: secondary }}>4 chapters · 10 interactive lessons · Web MIDI</div>
        </div>
        <div style={{ display: "flex", width: "45%", alignItems: "center", justifyContent: "center", border: `1px solid ${frame}`, borderRadius: 16, background: "#FFFFFF80" }}>
          <ChordDiagram />
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Geist", data: regular, weight: 400 },
        { name: "Geist", data: bold, weight: 700 },
        { name: mono, data: monoRegular, weight: 400 },
      ],
    },
  );
}
