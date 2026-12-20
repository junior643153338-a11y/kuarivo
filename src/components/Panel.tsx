import { useState } from "react";
type RecordRow = [string, string, number];
interface Module {
  name: string;
  unit: string;
  rows: RecordRow[];
}
const modules: Module[] = [
  {
    name: "Pedidos",
    unit: "Unidades",
    rows: [
      ["P-102 · Lámparas", "En ruta", 46],
      ["P-103 · Sillas", "Pendiente", 26],
      ["P-104 · Mesas", "En ruta", 14],
      ["P-105 · Paneles", "Entregado", 83],
    ],
  },
  {
    name: "Inventario",
    unit: "Existencias",
    rows: [
      ["Lámparas", "Normal", 82],
      ["Sillas", "Reponer", 4],
      ["Mesas", "Normal", 41],
      ["Paneles", "Reponer", 9],
    ],
  },
  {
    name: "Facturación",
    unit: "USD",
    rows: [
      ["F-261 · Tienda Norte", "Pagada", 840],
      ["F-262 · Local Sol", "Pendiente", 230],
      ["F-263 · Estudio Sur", "Pagada", 510],
      ["F-264 · Casa Uno", "Vencida", 315],
    ],
  },
  {
    name: "Producción",
    unit: "Piezas",
    rows: [
      ["Corte", "En curso", 150],
      ["Pulido", "En pausa", 32],
      ["Montaje", "En curso", 81],
      ["Acabado", "Finalizado", 52],
    ],
  },
  {
    name: "Empleados",
    unit: "Horas semanales",
    rows: [
      ["Equipo de taller", "Presencial", 160],
      ["Equipo comercial", "Híbrido", 75],
      ["Administración", "Híbrido", 82],
      ["Despacho", "Presencial", 64],
    ],
  },
  {
    name: "Clientes",
    unit: "Pedidos anuales",
    rows: [
      ["Tienda Norte", "Activo", 23],
      ["Local Sol", "Activo", 18],
      ["Estudio Sur", "En revisión", 7],
      ["Casa Uno", "En revisión", 11],
    ],
  },
  {
    name: "Automatización",
    unit: "Ejecuciones",
    rows: [
      ["Conciliar pagos", "Activa", 62],
      ["Notificar faltantes", "Activa", 32],
      ["Extraer facturas", "Pausada", 70],
      ["Clasificar consultas", "Activa", 120],
    ],
  },
  {
    name: "Análisis IA",
    unit: "Documentos clasificados",
    rows: [
      ["Facturas", "Revisar", 7],
      ["Órdenes", "Validado", 44],
      ["Remitos", "Revisar", 12],
      ["Solicitudes", "Validado", 31],
    ],
  },
];
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export default function Panel() {
  const [current, select] = useState(modules[0]);
  const [query, search] = useState(""),
    [status, filter] = useState("");
  const rows = current.rows.filter(
    ([name, state]) =>
      (!status || state === status) &&
      normalize(name + " " + state).includes(normalize(query.trim())),
  );
  const total = rows.reduce((sum, row) => sum + row[2], 0);
  const peak = Math.max(...current.rows.map((row) => row[2]));
  const pending = rows
    .filter((row) => row[1] === "Revisar")
    .reduce((sum, row) => sum + row[2], 0);
  return (
    <div className="panel">
      <div className="modules">
        {modules.map((m) => (
          <button
            key={m.name}
            aria-pressed={m === current}
            onClick={() => {
              select(m);
              search("");
              filter("");
            }}
          >
            {m.name}
          </button>
        ))}
      </div>
      <div className="report">
        <div className="grid">
          <input
            aria-label="Buscar"
            type="search"
            placeholder="Buscar registros"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <select
            aria-label="Estado"
            value={status}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">Todos los estados</option>
            {Array.from(new Set(current.rows.map((row) => row[1]))).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div aria-live="polite">
          <h2>{current.name}</h2>
          <p className="total">
            {total.toLocaleString("es-PY")} <small>{current.unit}</small>
          </p>
          {current.name === "Análisis IA" && (
            <p>
              Ejemplo de análisis local con reglas de demostración. Hay{" "}
              {pending} documentos para revisión humana en esta selección.
            </p>
          )}
          {!rows.length && (
            <p>
              Sin resultados.{" "}
              <button
                className="btn"
                onClick={() => {
                  search("");
                  filter("");
                }}
              >
                Limpiar filtros
              </button>
            </p>
          )}
          {rows.map(([name, state, value]) => (
            <div className="entry" key={name}>
              <div className="row">
                <span>
                  {name}
                  <small>{state}</small>
                </span>
                <strong>{value}</strong>
              </div>
              <div className="bar">
                <i style={{ width: (value / peak) * 100 + "%" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
