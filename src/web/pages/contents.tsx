import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { AreaBadge } from "@/components/area-badge";
import { getContents } from "@/lib/api";
import { BookOpen, Search, Eye, Lock, Star, Crown } from "lucide-react";
import { toggleFavorite, getFavorites } from "@/lib/api";
import { useSession } from "@/lib/auth";

const AREAS = [
  { value: "", label: "Todas as Áreas" },
  { value: "penal", label: "Direito Penal" },
  { value: "civil", label: "Direito Civil" },
  { value: "constitucional", label: "Constitucional" },
  { value: "administrativo", label: "Administrativo" },
  { value: "trabalho", label: "Trabalhista" },
  { value: "tributario", label: "Tributário" },
];

export default function Contents() {
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [area, setArea] = useState("");
  const [q, setQ] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const { data: session } = useSession();

  const load = async () => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (area) params.area = area;
    if (q) params.q = q;
    const res = await getContents(params).catch(() => ({ items: [], total: 0 }));
    setItems(res.items);
    setTotal(res.total);
    setLoading(false);
  };

  useEffect(() => { load(); }, [area, q]);

  useEffect(() => {
    if (session) {
      getFavorites().then((r) => setFavorites(r.items.map((f: any) => f.itemId))).catch(() => {});
    }
  }, [session]);

  const handleFavorite = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    if (!session) return;
    const res = await toggleFavorite("content", id).catch(() => null);
    if (res) {
      setFavorites((prev) => res.favorited ? [...prev, id] : prev.filter((f) => f !== id));
    }
  };

  return (
    <AppLayout>
      {/* Header */}
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold mb-1">Biblioteca de Resumos</h2>
        <p className="text-muted-foreground text-sm">Resumos organizados por área do Direito, elaborados por especialistas.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar resumos..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary/40 focus:outline-none text-sm transition-colors"
          />
        </div>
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

      <p className="text-xs text-muted-foreground mb-4">{total} resumo{total !== 1 ? "s" : ""} encontrado{total !== 1 ? "s" : ""}</p>

      {/* Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="h-48 rounded-xl bg-card border border-border animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen size={40} className="text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Nenhum resumo encontrado</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <Link key={item.id} href={`/resumos/${item.slug}`}>
              <a className="flex flex-col p-5 rounded-xl bg-card border border-border card-hover cursor-pointer h-full">
                <div className="flex items-start justify-between mb-3">
                  <AreaBadge area={item.areaOfLaw} />
                  <div className="flex items-center gap-2">
                    {item.isPremium && (
                      <span className="text-xs px-1.5 py-0.5 rounded-full border border-[#F5A623]/30 text-[#F5A623] flex items-center gap-1">
                        <Crown size={10} /> Premium
                      </span>
                    )}
                    {session && (
                      <button
                        onClick={(e) => handleFavorite(e, item.id)}
                        className={`transition-colors ${favorites.includes(item.id) ? "text-[#F5A623]" : "text-muted-foreground hover:text-[#F5A623]"}`}
                      >
                        <Star size={14} fill={favorites.includes(item.id) ? "currentColor" : "none"} />
                      </button>
                    )}
                  </div>
                </div>
                <h3 className="font-semibold text-sm leading-snug mb-2 line-clamp-2">{item.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed flex-1 line-clamp-3">{item.summary}</p>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Eye size={11} /> {item.viewCount} leituras
                  </span>
                  {item.locked ? (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Lock size={11} /> Bloqueado
                    </span>
                  ) : (
                    <span className="text-xs text-primary">Ler →</span>
                  )}
                </div>
              </a>
            </Link>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
