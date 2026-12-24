"use client";

// Catches throws in the root layout itself. Without this, any client-side
// error (e.g. a Safari-only API failure) unmounts the entire React tree to a
// permanent blank white page.
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          display: "flex",
          minHeight: "100vh",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: "1.5rem",
        }}
      >
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#1c1a19" }}>
          Something went wrong
        </h1>
        <p style={{ fontSize: "0.875rem", color: "#4b5563" }}>
          An unexpected error occurred. Please try again.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            border: "1px solid #1c1a19",
            padding: "0.5rem 1rem",
            fontSize: "0.75rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            cursor: "pointer",
            background: "none",
            color: "#1c1a19",
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
