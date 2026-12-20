import { useState, type SubmitEvent } from "react";
import { download } from "./files";
import "../design/forms.css";
const whatsapp = import.meta.env.PUBLIC_WHATSAPP;
export default function Contact() {
  const [status, setStatus] = useState("");
  async function prepare(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const files = form.getAll("documentos") as File[];
    if (files.reduce((sum, file) => sum + file.size, 0) > 20 * 1024 * 1024) {
      setStatus("Los adjuntos superan los 20 MB.");
      return;
    }
    try {
      setStatus("Preparando documentos…");
      const { zipSync, strToU8 } = await import("fflate");
      const data: Record<string, Uint8Array> = {
        "reunion.txt": strToU8(
          ["nombre", "empresa", "correo", "proyecto"]
            .map((key) => key + ": " + form.get(key))
            .join("\n"),
        ),
      };
      for (const [i, file] of files.entries()) {
        if (file.name)
          data[
            "documentos/" + (i + 1) + "-" + file.name.replace(/[\\/]/g, "_")
          ] = new Uint8Array(await file.arrayBuffer());
      }
      download(
        "KUARIVO-reunion.zip",
        zipSync(data, { level: 0 }),
        "application/zip",
      );
      setStatus(
        "Archivo preparado en tu equipo. La solicitud sigue pendiente de envío.",
      );
    } catch {
      setStatus("No se pudo preparar el archivo. Revisá los adjuntos.");
    }
  }
  return (
    <form onSubmit={prepare}>
      <h3>Solicitar una reunión</h3>
      <label>
        Nombre
        <input name="nombre" autoComplete="name" required pattern=".*\S.*" />
      </label>
      <label>
        Empresa
        <input
          name="empresa"
          autoComplete="organization"
          required
          pattern=".*\S.*"
        />
      </label>
      <label>
        Correo
        <input name="correo" type="email" autoComplete="email" required />
      </label>
      <label>
        ¿Qué te gustaría resolver?
        <textarea name="proyecto" required rows={3} />
      </label>
      <label>
        Documentación opcional · hasta 20 MB
        <input type="file" multiple name="documentos" />
      </label>
      <p>
        El formulario prepara un archivo local. El envío de solicitudes está
        pendiente de configuración.
      </p>
      <button className="btn primary">Descargar solicitud ↓</button>
      {whatsapp ? (
        <a className="btn" href={"https://wa.me/" + whatsapp}>
          WhatsApp Business ↗
        </a>
      ) : (
        <button disabled type="button" className="btn">
          WhatsApp Business · Pendiente
        </button>
      )}
      <p role="status">{status}</p>
    </form>
  );
}
