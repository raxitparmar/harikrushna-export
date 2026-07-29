import { ImageResponse } from "next/og";

import company from "@/data/company.json";

export const alt = `${company.name} — ${company.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background:
            "linear-gradient(135deg, #071a30 0%, #0b2440 55%, #0a3a5c 100%)",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* accent glow */}
        <div
          style={{
            position: "absolute",
            top: -160,
            right: -120,
            width: 480,
            height: 480,
            borderRadius: 9999,
            background: "radial-gradient(circle, rgba(16,185,129,0.35), transparent 70%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -180,
            left: -120,
            width: 480,
            height: 480,
            borderRadius: 9999,
            background: "radial-gradient(circle, rgba(14,165,233,0.35), transparent 70%)",
            display: "flex",
          }}
        />

        {/* top row */}
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: 18,
              background: "#0a1a2f",
              border: "2px solid rgba(16,185,129,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#10b981",
              fontSize: 40,
              fontWeight: 800,
            }}
          >
            H
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "white", fontSize: 30, fontWeight: 700 }}>
              Harikrushna
            </span>
            <span
              style={{
                color: "#7dd3fc",
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: 6,
              }}
            >
              EXPORTS
            </span>
          </div>
        </div>

        {/* headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              color: "white",
              fontSize: 66,
              fontWeight: 800,
              lineHeight: 1.08,
              maxWidth: 900,
              letterSpacing: -1.5,
            }}
          >
            Delivering Premium Agricultural Products Across the Globe
          </div>
          <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 26, maxWidth: 820 }}>
            Rice · Spices · Pulses · Fresh Produce — exported worldwide
          </div>
        </div>

        {/* bottom row */}
        <div style={{ display: "flex", gap: 14 }}>
          {["APEDA", "FSSAI", "Spices Board", "IEC", "MSME"].map((c) => (
            <div
              key={c}
              style={{
                display: "flex",
                padding: "10px 20px",
                borderRadius: 9999,
                border: "1px solid rgba(255,255,255,0.2)",
                color: "rgba(255,255,255,0.85)",
                fontSize: 20,
                fontWeight: 600,
              }}
            >
              {c}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
