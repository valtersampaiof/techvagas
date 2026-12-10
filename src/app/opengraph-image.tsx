import { ImageResponse } from "next/og";

export const alt = "TechVagas: vagas de TI e os cursos para chegar até elas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Imagem que aparece quando o link do site é compartilhado (WhatsApp, LinkedIn, etc.). Mesmo visual do site. */
export default function ImagemDeCompartilhamento() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 90px",
          color: "#12382e",
          background: "#f3f4f1",
        }}
      >
        <div style={{ display: "flex", fontSize: 52, fontWeight: 800 }}>
          <span style={{ background: "#f7dc5b", padding: "0 10px" }}>techvagas</span>
        </div>
        <div style={{ marginTop: 48, fontSize: 74, fontWeight: 800, lineHeight: 1.08, color: "#0a211b" }}>
          Toda vaga de TI mostra o que falta para você chegar lá.
        </div>
        <div style={{ marginTop: 32, fontSize: 32, color: "#3f4f4a" }}>Vagas do estágio à liderança, em CLT e PJ, e os cursos para cada lacuna.</div>
      </div>
    ),
    { ...size },
  );
}
