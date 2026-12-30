import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0E1A2B",
          color: "#FFB547",
          fontSize: 27,
          fontWeight: 700,
          letterSpacing: -1.5,
          position: "relative",
          border: "3px solid #2A4060",
        }}
      >
        MF
        <div
          style={{
            position: "absolute",
            top: 9,
            right: 9,
            width: 9,
            height: 9,
            borderRadius: 999,
            background: "#5CC8E8",
          }}
        />
      </div>
    ),
    { ...size },
  );
}
