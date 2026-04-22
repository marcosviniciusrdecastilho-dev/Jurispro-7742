import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Search, Bell, Crown, X } from "lucide-react";
import { globalSearch } from "@/lib/api";
import { useSession } from "@/lib/auth";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/resumos": "Resumos Jurídicos",
  "/jurisprudencia": "Jurisprudência",
  "/modelos": "Modelos de Peças",
  "/favoritos": "Favoritos",
  "/downloads": "Meus Downloads",
  "/admin": "Painel Administrativo",
  "/admin/conteudos": "Gerenciar Conteúdos",
  "/admin/jurisprudencias": "Gerenciar Jurisprudências",
  "/admin/documentos": "Gerenciar Documentos",
  "/admin/usuarios": "Gerenciar Usuários",
};

export function TopBar() {
  const [location, navigate] = useLocation();
  const { data: session } = useSession();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const title = PAGE_TITLES[location] ?? "JurisPro";

  useEffect(() => {
    if (query.length < 2) { setResults([]); setShowResults(false); return; }
    const t = setTimeout(() => {
      globalSearch(query).then((r) => { setResults(r.results); setShowResults(true); }).catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const categoryLabel: Record<string, string> = { resumo: "Resumo", jurisprudencia: "Jurisprud.", modelo: "Modelo" };
  const categoryRoute: Record<string, string> = { resumo: "/resumos", jurisprudencia: "/jurisprudencia", modelo: "/modelos" };

  const handleResultClick = (r: any) => {
    setQuery("");
    setShowResults(false);
    if (r.category === "resumo" && r.slug) navigate(`/resumos/${r.slug}`);
    else if (r.category === "modelo" && r.slug) navigate(`/modelos/${r.slug}`);
    else navigate(categoryRoute[r.category] ?? "/dashboard");
  };

  return (
    <header className="h-14 border-b border-border flex items-center gap-4 px-6 bg-background/80 backdrop-blur sticky top-0 z-30">
      <h1 className="font-display font-semibold text-base text-foreground flex-shrink-0">{title}</h1>

      {/* Search */}
      <div ref={searchRef} className="flex-1 max-w-md relative ml-4">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary border border-border focus-within:border-primary/40 transition-colors">
          <Search size={14} className="text-muted-foreground flex-shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar resumos, jurisprudências, modelos..."
            className="flex-1 bg-transparent text-sm outline-none text-foreground placeholder:text-muted-foreground"
          />
          {query && (
            <button onClick={() => { setQuery(""); setShowResults(false); }}>
              <X size={12} className="text-muted-foreground" />
            </button>
          )}
        </div>
        {showResults && results.length > 0 && (
          <div className="absolute top-full mt-2 left-0 right-0 bg-card border border-border rounded-lg shadow-2xl overflow-hidden z-50">
            {results.map((r, i) => (
              <button
                key={i}
                onClick={() => handleResultClick(r)}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-secondary transition-colors text-left"
              >
                <span className="text-xs px-1.5 py-0.5 rounded text-muted-foreground bg-secondary border border-border flex-shrink-0">
                  {categoryLabel[r.category]}
                </span>
                <span className="text-sm text-foreground truncate">{r.title}</span>
              </button>
            ))}
          </div>
        )}
        {showResults && results.length === 0 && query.length >= 2 && (
          <div className="absolute top-full mt-2 left-0 right-0 bg-card border border-border rounded-lg p-3 text-sm text-muted-foreground shadow-2xl z-50">
            Nenhum resultado encontrado.
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {/* Upgrade button */}
        <a href="/planos" className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border"
          style={{ borderColor: "rgba(245,166,35,0.3)", color: "#F5A623", background: "rgba(245,166,35,0.08)" }}>
          <Crown size={12} />
          Premium
        </a>
      </div>
    </header>
  );
}
