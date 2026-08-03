import { ImageResponse } from "next/og";

export const alt = "सुर्खेत टाइम्स — कर्णालीको समाचार";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "76px", background: "#f7f5f0", color: "#111" }}>
      <div style={{ fontSize: 92, fontWeight: 700, display: "flex" }}>सुर्खेत टाइम्स</div>
      <div style={{ width: "100%", height: 2, background: "#2c365e", margin: "36px 0" }} />
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34 }}>
        <span>कर्णालीको प्रमाणित समाचार</span><span style={{ color: "#d68c22" }}>SURKHETTIMES</span>
      </div>
    </div>,
    size,
  );
}
