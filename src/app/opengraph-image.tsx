import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Behind the Keys — a piano keyboard showing C major and its intervals, with the progression C → F → G7 → C.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ink = "#18181B";
const secondary = "#59534B";
const paper = "#FBF9F5";
const gridLine = "#ECE8E0";
const frame = "#DAD2C5";
const mono = "Geist Mono";

const blue = { fill: "#DBEAFE", accent: "#3B82F6" };
const amber = { fill: "#FDE68A", accent: "#F59E0B" };
const green = { fill: "#A7F3D0", accent: "#10B981" };
const features = [
  { label: "10 LESSONS", color: blue.accent },
  { label: "LIVE ANALYZER", color: amber.accent },
  { label: "GRAND PIANO", color: green.accent },
];

const keys = [
  { note: "C", color: blue },
  { note: "D" },
  { note: "E", color: amber },
  { note: "F" },
  { note: "G", color: green },
  { note: "A" },
  { note: "B" },
];
const keyWidth = 58;
const keyboardWidth = keys.length * keyWidth;
const keyboardTop = 111;
const keyHeight = 155;
const diagramHeight = keyboardTop + keyHeight + 6;
const keyCenter = (index: number) => (index + 0.5) * keyWidth;
const intervals = [
  { from: 0, to: 2, label: "+4" },
  { from: 2, to: 4, label: "+3" },
];
const progression = [
  { label: "I · C", fill: blue.fill },
  { label: "IV · F", fill: "#FFFFFF" },
  { label: "V7 · G7", fill: "#FFFFFF" },
  { label: "I · C", fill: blue.fill },
];

function ChordDiagram() {
  return (
    <div style={{ display: "flex", position: "relative", width: keyboardWidth, height: diagramHeight }}>
      <svg width={keyboardWidth} height={diagramHeight} viewBox={`0 0 ${keyboardWidth} ${diagramHeight}`} style={{ position: "absolute", top: 0, left: 0 }}>
        {intervals.map(({ from, to }) => (
          <path
            key={from}
            d={`M${keyCenter(from)} ${keyboardTop} V89 C${keyCenter(from)} 23 ${keyCenter(to)} 23 ${keyCenter(to)} 89 V${keyboardTop}`}
            fill="none"
            stroke={ink}
            strokeWidth="1.5"
          />
        ))}
        {keys.map(({ note, color }, index) => (
          <g key={note}>
            <rect
              x={index * keyWidth + 0.75}
              y={keyboardTop + 4}
              width={keyWidth - 1.5}
              height={keyHeight}
              rx="4"
              fill={color?.accent ?? frame}
              stroke={color?.accent ?? ink}
              strokeWidth="1.5"
            />
            <rect
              x={index * keyWidth + 0.75}
              y={keyboardTop}
              width={keyWidth - 1.5}
              height={keyHeight}
              rx="4"
              fill={color?.fill ?? "#FFFFFF"}
              stroke={ink}
              strokeWidth="1.5"
            />
          </g>
        ))}
        {[1, 2, 4, 5, 6].map((boundary) => (
          <rect key={boundary} x={boundary * keyWidth - 14} y={keyboardTop} width="28" height="94" rx="3" fill={ink} />
        ))}
      </svg>
      {intervals.map(({ from, to, label }) => (
        <div
          key={label}
          style={{
            position: "absolute", left: (keyCenter(from) + keyCenter(to)) / 2 - 25,
            top: 22, width: 50, height: 34, display: "flex", alignItems: "center",
            justifyContent: "center", border: `1px solid ${ink}`, borderRadius: 6,
            background: "#FFFFFF", fontFamily: mono, fontSize: 20,
          }}
        >
          {label}
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, bottom: 17, display: "flex", fontFamily: mono, fontSize: 24 }}>
        {keys.map(({ note }) => (
          <span key={note} style={{ display: "flex", width: keyWidth, justifyContent: "center" }}>
            {note}
          </span>
        ))}
      </div>
    </div>
  );
}

function ChordProgression() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 7, width: keyboardWidth, fontFamily: mono, fontSize: 15 }}>
      {progression.map(({ label, fill }, index) => (
        <div key={index} style={{ display: "flex", alignItems: "center", gap: 7 }}>
          {index > 0 && (
            <svg width="20" height="10" viewBox="0 0 20 10">
              <path d="M0 5h14" stroke={ink} />
              <path d="M13 1l7 4-7 4Z" fill={ink} />
            </svg>
          )}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 76, height: 38, border: `1px solid ${ink}`, borderRadius: 6, background: fill }}>
            {label}
          </div>
        </div>
      ))}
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
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span>See the</span>
                <div style={{ display: "flex", position: "relative", padding: "0 6px" }}>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 4, bottom: -3, background: "#FEF3C7", borderRadius: 8 }} />
                  <span style={{ position: "relative" }}>harmony</span>
                </div>
              </div>
              <span>behind the notes</span>
            </div>
            <div style={{ fontSize: 25, lineHeight: 1.3, color: secondary, maxWidth: 490 }}>
              Interactive piano lessons to understand chords, intervals, voice leading and improvisation.
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              {features.map(({ label, color }) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, border: `1px solid ${ink}`, borderRadius: 999, background: "#FFFFFF", padding: "8px 13px", fontFamily: mono, fontSize: 14 }}>
                  <div style={{ width: 6, height: 6, borderRadius: 3, background: color }} />
                  {label}
                </div>
              ))}
            </div>
          </div>
          <div style={{ fontFamily: mono, fontSize: 15, color: secondary }}>4 chapters · 10 interactive lessons · Web MIDI</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", width: "45%", alignItems: "center", justifyContent: "center", gap: 19, border: `1px solid ${ink}`, borderRadius: 16, background: "#FFFFFF66" }}>
          <div style={{ display: "flex", border: `1px solid ${ink}`, borderRadius: 6, background: "#FFFFFF", padding: "8px 12px", fontFamily: mono, fontSize: 15 }}>
            C MAJOR · ROOT POSITION (4 + 3)
          </div>
          <ChordDiagram />
          <ChordProgression />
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
