import { ImageResponse } from "next/og";
import { PianoMark } from "@/components/PianoMark";

export function pianoIcon(size: { width: number; height: number }, padding = 0) {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", padding, backgroundColor: padding ? "#FBF9F5" : "transparent" }}>
      <PianoMark size={size.width - 2 * padding} />
    </div>,
    size,
  );
}
