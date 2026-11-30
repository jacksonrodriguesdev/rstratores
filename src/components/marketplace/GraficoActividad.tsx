import { useEffect, useState } from "react";
import { estatisticasFn } from "@/lib/marketplace";

type Dia = { dia: string; views: number; whatsapp: number };

export function GraficoActividad({ es }: { es: boolean }) {
  const [dias, setDias] = useState<Dia[]>([]);
  useEffect(() => {
    estatisticasFn()
      .then((r) => setDias(r.dias))
      .catch(() => {});
  }, []);

  if (dias.length === 0) return null;
  const totalViews = dias.reduce((s, d) => s + d.views, 0);
  const totalWa = dias.reduce((s, d) => s + d.whatsapp, 0);
  if (totalViews + totalWa === 0) return null;

  const max = Math.max(1, ...dias.map((d) => Math.max(d.views, d.whatsapp)));
  const W = 560;
  const H = 150;
  const pad = 18;
  const bw = (W - pad * 2) / dias.length; // largura por dia
  const barW = Math.max(3, bw / 2 - 2);
  const y = (v: number) => H - pad - (v / max) * (H - pad * 2);

  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-600">
          {es ? "Actividad (14 días)" : "Atividade (14 dias)"}
        </h2>
        <div className="flex gap-3 text-xs">
          <span className="flex items-center gap-1 text-slate-500">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-slate-400" />{" "}
            {es ? "Visitas" : "Visitas"} ({totalViews})
          </span>
          <span className="flex items-center gap-1 text-slate-500">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-600" />{" "}
            {es ? "Contactos" : "Contatos"} ({totalWa})
          </span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="actividad">
        <line x1={pad} y1={H - pad} x2={W - pad} y2={H - pad} stroke="#e2e8f0" strokeWidth="1" />
        {dias.map((d, i) => {
          const x = pad + i * bw;
          const dd = d.dia.slice(8, 10);
          return (
            <g key={d.dia}>
              <rect
                x={x + bw / 2 - barW - 1}
                y={y(d.views)}
                width={barW}
                height={Math.max(0, H - pad - y(d.views))}
                rx="2"
                fill="#94a3b8"
              >
                <title>{`${d.dia}: ${d.views} ${es ? "visitas" : "visitas"}`}</title>
              </rect>
              <rect
                x={x + bw / 2 + 1}
                y={y(d.whatsapp)}
                width={barW}
                height={Math.max(0, H - pad - y(d.whatsapp))}
                rx="2"
                fill="#059669"
              >
                <title>{`${d.dia}: ${d.whatsapp} ${es ? "contactos" : "contatos"}`}</title>
              </rect>
              {(i % 2 === 0 || i === dias.length - 1) && (
                <text x={x + bw / 2} y={H - 4} textAnchor="middle" fontSize="8" fill="#94a3b8">
                  {dd}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
