import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};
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
          backgroundColor: "#D9481C",
          color: "#F6EFE7",
          fontWeight: 800,
          fontSize: 15,
          letterSpacing: "-0.04em",
          border: "2px solid #120D0B",
        }}
      >
        AG.
      </div>
    ),
    { ...size }
  );
}
