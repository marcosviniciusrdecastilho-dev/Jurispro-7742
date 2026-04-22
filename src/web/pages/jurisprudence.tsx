import { useEffect, useState } from "react";
import { Link } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { AreaBadge } from "@/components/area-badge";
import { getJurisprudences } from "@/lib/api";
import { Scale, Search, Clock, User, Hash } from "lucide-react";

const COURTS = ["", "STF", "STJ", "TST", "STM", "TRF", "TJ-SP", "TJ-RJ", "TJ-MG"];
const AREAS = [
  { value: "", label: "Todas" },
  { value: "penal", label: "Penal" },
  { value: "civil", label: "Civil" },
  { value: "constitucional", label: "Constitucional" },
  { value: "administrativo", label: "Administrativo" },
  { value: "trabalho", label: "Trabalhista" },
  { value: "tributario", label: "Tributário" },
];

export default function Jurisprudence() {
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [court, setCourt] = useState("");
  const [area, setArea] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (court) params.court = court;
    if (area) params.area = area;
    if (q) params.q = q;
    const res = await getJurisprudences(params).catch(() => ({ items: [], total: 0 }));
    setItems(res.items);
    setTotal(res.total);
    setLoading(false);
  };

  useEffect(() => { load(); }, [court, area, q]);

  return (
    <AppLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold mb-1">Banco de Jurisprudência</h2>
        <p className="text-muted-foreground text-sm">Decisões do STF, STJ, TST e tribunais estaduais. Conteúdo público.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por ementa, relator..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary/40 focus:outline-none text-sm transition-colors"
          />
        </div>
        <select
          value={court}
          onChange={(e) => setCourt(e.target.value)}
          className="px-3 py-2.5 rounded-lg bg-secondary border border-border text-sm focus:border-primary/40 focus:outline-none"
        >
          <option value="">Todos os Tribunais</option>
          {COURTS.filter(Boolean).map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="flex gap-2 flex-wrap">
          {AREAS.map((a) => (
            <button
              key={a.value}
              onClick={() => setArea(a.value)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors border ${
                area === a.value
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground mb-4">{total} resultado{total !== 1 ? "s" : ""}</p>

      {loading ? (
        <div className="space-y-4">
          {Array(4).fill(0).map((_, i) => <div key={i} className="h-32 rounded-xl bg-card border border-border animate-pulse" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <Scale size={40} className="text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Nenhuma jurisprudência encontrada</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="bg-card border border-border rounded-xl overflow-hidden card-hover">
              <div
                className="p-5 cursor-pointer"
                onClick={() => setExpanded(expanded === item.id ? null : item.id)}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className="px-2.5 py-1 rounded-lg text-xs font-bold bg-primary/10 text-primary">{item.court}</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <AreaBadge area={item.areaOfLaw} size="sm" />
                      {item.processNumber && (
                        <span className="text-xs font-mono text-muted-foreground flex items-center gap-1">
                          <Hash size={10} /> {item.processNumber}
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-sm leading-snug mb-2">{item.title}</h3>
                    <p className={`text-xs text-muted-foreground leading-relaxed ${expanded !== item.id ? "line-clamp-2" : ""}`}>
                      {item.ementa}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border text-xs text-muted-foreground">
                  {item.rapporteur && (
                    <span className="flex items-center gap-1"><User size={11} /> {item.rapporteur}</span>
                  )}
                  {item.judgedAt && (
                    <span className="flex items-center gap-1"><Clock size={11} /> {new Date(item.judgedAt).toLocaleDateString("pt-BR")}</span>
                  )}
                  <span className="ml-auto text-primary text-xs">{expanded === item.id ? "▲ Recolher" : "▼ Ver ementa completa"}</span>
                </div>
              </div>
              {expanded === item.id && item.body && (
                <div className="px-5 pb-5 border-t border-border">
                  <div className="mt-4 p-4 rounded-lg bg-secondary text-xs text-muted-foreground leading-relaxed font-mono">
                    {item.body}
                  </div>
                  {item.sourceUrl && (
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 text-xs text-primary hover:underline flex items-center gap-1"
                    >
                      Ver no tribunal original →
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
