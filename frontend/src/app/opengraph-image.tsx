import { ImageResponse } from "next/og";

export const alt = "Aditya Gupta — AI Engineer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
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
          padding: "52px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#F6EFE7",
            border: "5px solid #120D0B",
            boxShadow: "14px 14px 0px 0px #120D0B",
            padding: "52px 60px",
            color: "#120D0B",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "2px solid rgba(18, 13, 11, 0.18)",
              paddingBottom: "22px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                fontSize: 38,
                fontWeight: 800,
                letterSpacing: "-0.03em",
              }}
            >
              <span>AG</span>
              <span style={{ color: "#D9481C" }}>.</span>
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 22,
                fontWeight: 700,
                color: "#2B3A8C",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
              }}
            >
              AI Engineer
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "18px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 88,
                fontWeight: 800,
                letterSpacing: "-0.04em",
                lineHeight: 0.95,
                textTransform: "uppercase",
                color: "#120D0B",
              }}
            >
              Aditya Gupta
            </div>
            <div
              style={{
                display: "flex",
                width: "220px",
                height: "6px",
                backgroundColor: "#D9481C",
              }}
            />
            <div
              style={{
                display: "flex",
                fontSize: 32,
                fontWeight: 500,
                lineHeight: 1.35,
                color: "#120D0B",
                maxWidth: "880px",
              }}
            >
              I build agentic AI, RAG and LLM apps with Python and FastAPI.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "2px solid rgba(18, 13, 11, 0.18)",
              paddingTop: "22px",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "14px",
                fontSize: 19,
                fontWeight: 700,
                color: "#2B3A8C",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              <span>Python</span>
              <span>·</span>
              <span>FastAPI</span>
              <span>·</span>
              <span>LangGraph</span>
              <span>·</span>
              <span>RAG</span>
              <span>·</span>
              <span>ChromaDB</span>
            </div>

            <div
              style={{
                display: "flex",
                fontSize: 19,
                fontWeight: 700,
                color: "#D9481C",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              github.com/ag22042008
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
