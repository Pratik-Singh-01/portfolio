import { ImageResponse } from "next/og";
import { getPublishedContent } from "@/lib/content/store";

export const alt = "Portfolio card with name and tagline";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Text-only social preview card: no photos, just the name and tagline.
export default async function OpenGraphImage() {
  const { profile, appearance } = await getPublishedContent();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#ffffff",
          color: "#18181b",
          borderLeft: `24px solid ${appearance.accent}`,
        }}
      >
        <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -2 }}>{profile.name}</div>
        <div style={{ fontSize: 36, marginTop: 24, color: "#52525b", lineHeight: 1.3 }}>{profile.tagline}</div>
        {profile.location && <div style={{ fontSize: 26, marginTop: 40, color: "#52525b" }}>{profile.location}</div>}
      </div>
    ),
    size,
  );
}
