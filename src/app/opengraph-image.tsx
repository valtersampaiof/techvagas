import { ImageResponse } from "next/og";

export const alt = "TechVagas: vagas de TI e os cursos para chegar até elas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Imagem que aparece quando o link do site é compartilhado (WhatsApp, LinkedIn, etc.). Mesmo visual do site. */
export default function ImagemDeCompartilhamento() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 80px", color: "#fff", background: "#2431a8" }}>
        <div style={{ display: "flex" }}>
          <span style={{ background: "#ffc71f", color: "#141a4a", border: "6px solid #fff", borderRadius: 12, padding: "4px 20px", fontSize: 44, fontWeight: 800, transform: "rotate(-3deg)" }}>
            TechVagas
          </span>
        </div>
        <div style={{ display: "flex", marginTop: 44, fontSize: 84, fontWeight: 800 }}>Tem, tem, tem,</div>
        <div style={{ display: "flex", fontSize: 190, fontWeight: 800, lineHeight: 1, color: "#ffc71f" }}>falta.</div>
        <div style={{ display: "flex", marginTop: 36, fontSize: 32 }}>Vagas de TI, o que falta no seu currículo e o curso que completa.</div>
      </div>
    ),
    { ...size },
  );
}
