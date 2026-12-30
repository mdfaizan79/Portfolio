import { ImageResponse } from "next/og";

export const alt =
  "MD Faizan — Software Engineer. I build safety-critical embedded software and full-stack AI applications.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px 52px",
          backgroundImage:
            "radial-gradient(circle at 88% 8%, rgba(92,200,232,0.22), transparent 46%), radial-gradient(circle at 4% 96%, rgba(255,181,71,0.16), transparent 44%), linear-gradient(135deg, #0E1A2B 0%, #12243C 52%, #0E1A2B 100%)",
          color: "#E8EEF5",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            backgroundImage:
              "linear-gradient(90deg, #FFB547 0%, #FFB547 32%, #5CC8E8 32%, #5CC8E8 100%)",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                width: 58,
                height: 58,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 12,
                border: "2px solid #6F87A3",
                backgroundColor: "#16263D",
                color: "#FFB547",
                fontSize: 24,
                fontWeight: 700,
                marginRight: 18,
              }}
            >
              MF
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 22, fontWeight: 600, color: "#E8EEF5" }}>
                MD Faizan
              </div>
              <div
                style={{
                  fontSize: 14,
                  letterSpacing: 2.4,
                  color: "#9DB0C7",
                  textTransform: "uppercase",
                }}
              >
                Software Engineer
              </div>
            </div>
          </div>
          <div
            style={{
              fontSize: 15,
              letterSpacing: 2.6,
              color: "#5CC8E8",
              textTransform: "uppercase",
            }}
          >
            Portfolio
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 104,
              fontWeight: 700,
              letterSpacing: -4,
              lineHeight: 1,
              color: "#E8EEF5",
              marginBottom: 26,
            }}
          >
            MD FAIZAN
          </div>
          <div
            style={{
              fontSize: 37,
              lineHeight: 1.24,
              color: "#CFDCEB",
              maxWidth: 980,
              letterSpacing: -0.6,
            }}
          >
            I build safety-critical embedded software and full-stack AI
            applications.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #2A4060",
            paddingTop: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "9px 18px",
                borderRadius: 999,
                border: "1px solid #2A4060",
                backgroundColor: "rgba(22,38,61,0.8)",
                fontSize: 18,
                color: "#FFB547",
                marginRight: 14,
              }}
            >
              Embedded · FADEC · DO-178C
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "9px 18px",
                borderRadius: 999,
                border: "1px solid #2A4060",
                backgroundColor: "rgba(22,38,61,0.8)",
                fontSize: 18,
                color: "#5CC8E8",
              }}
            >
              Full-stack · React · AI
            </div>
          </div>
          <div style={{ fontSize: 18, color: "#9DB0C7" }}>
            mdfaizan7707@gmail.com
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
