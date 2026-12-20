import { useState, useEffect } from "react";
import { services, sectors, base } from "../catalog/es";
import { pdf } from "./files";
import "../design/forms.css";
const fields = [
  ["Sector", [...sectors.map((s) => s[1]), "Otro sector"]],
  ["Trabajadores", ["1 a 10", "11 a 50", "51 a 200", "Más de 200"]],
  [
    "Necesidad principal",
    [
      "Vender por internet",
      "Reducir tareas manuales",
      "Centralizar información",
      "Mejorar la atención",
      "Supervisar operaciones",
    ],
  ],
  ["Tipo de proyecto", services.map((s) => s[0])],
  [
    "Presupuesto aproximado (USD)",
    [
      "Por definir",
      "Hasta 2.000",
      "2.001 a 5.000",
      "5.001 a 15.000",
      "Más de 15.000",
    ],
  ],
  [
    "Plazo deseado",
    [
      "Flexible",
      "Menos de un mes",
      "1 a 3 meses",
      "3 a 6 meses",
      "Más de 6 meses",
    ],
  ],
] as const;
const features = [
  "Acceso por roles",
  "Pagos",
  "Panel de gestión",
  "Catálogo",
  "Asistente IA",
  "Visor 3D",
  "Alertas",
  "Integración con ERP",
  "Informes",
  "Uso sin conexión",
];
export interface Opportunity {
  values: string[];
  features: string[];
}
export function toOpportunity(data: Opportunity) {
  return Object.fromEntries([
    ...fields.map(([key], i) => [key, data.values[i]]),
    ["Funcionalidades", data.features.join(", ") || "Por definir"],
  ]) as Record<string, string>;
}
export default function Planner() {
  const [values, change] = useState<string[]>(
    fields.map(([, options]) => options[0]),
  );
  const [selected, set] = useState<string[]>([]);
  const [status, message] = useState("");
  function update(i: number, value: string) {
    change((old) => old.map((v, n) => (n === i ? value : v)));
  }
  useEffect(() => {
    const sector = new URLSearchParams(location.search).get("sector");
    if (sector && fields[0][1].includes(sector)) update(0, sector);
  }, []);
  const entries = Object.entries(toOpportunity({ values, features: selected }));
  return (
    <div className="grid planner">
      <form onSubmit={(e) => e.preventDefault()}>
        {fields.map(([key, options], i) => (
          <label key={key}>
            {key}
            <select
              value={values[i]}
              onChange={(e) => update(i, e.target.value)}
            >
              {options.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        ))}
        <fieldset>
          <legend>Funcionalidades deseadas</legend>
          {features.map((f) => (
            <label className="choice" key={f}>
              <input
                type="checkbox"
                checked={selected.includes(f)}
                onChange={(e) =>
                  set(
                    e.target.checked
                      ? [...selected, f]
                      : selected.filter((v) => v !== f),
                  )
                }
              />
              {f}
            </label>
          ))}
        </fieldset>
      </form>
      <aside>
        <div className="kicker">Resumen del proyecto</div>
        <h3>{values[3]}</h3>
        {entries
          .filter((_, i) => i !== 3)
          .map(([k, v]) => (
            <div className="row" key={k}>
              <span className="muted">{k}</span>
              <strong>{v}</strong>
            </div>
          ))}
        <p>
          Este resumen se genera en tu dispositivo. Podés adjuntarlo a tu
          solicitud de reunión.
        </p>
        <div className="actions">
          <button
            className="btn primary"
            onClick={async () => {
              message("Preparando…");
              try {
                await pdf(entries);
                message("PDF preparado localmente.");
              } catch {
                message("Error al preparar el PDF. Intentá de nuevo.");
              }
            }}
          >
            Descargar PDF ↓
          </button>
          <a className="btn" href={base + "#contacto"}>
            Preparar reunión ↗
          </a>
        </div>
        <p role="status">{status}</p>
      </aside>
    </div>
  );
}
