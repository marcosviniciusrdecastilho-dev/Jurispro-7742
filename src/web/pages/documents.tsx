import { useEffect, useState } from "react";
import { Link } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { AreaBadge } from "@/components/area-badge";
import { getDocuments, getPurchases, createPurchase } from "@/lib/api";
import { FileText, Search, Download, Crown, Lock, Star, ShoppingCart, ExternalLink } from "lucide-react";
import { useSession } from "@/lib/auth";
import { useCustomer } from "autumn-js/react";

const DOC_TYPES: Record<string, string> = {
  peticao_inicial: "Petição Inicial",
  recurso: "Recurso",
  contestacao: "Contestação",
  habeas_corpus: "Habeas Corpus",
  mandado_seguranca: "Mandado de Segurança",
  outros: "Outros",
};

const AREAS = [
  { value: "", label: "Todas" },
  { value: "penal", label: "Penal" },
  { value: "civil", label: "Civil" },
  { value: "constitucional", label: "Constitucional" },
  { value: "administrativo", label: "Administrativo" },
  { value: "trabalho", label: "Trabalhista" },
  { value: "tributario", label: "Tributário" },
];

export default function Documents() {
  const [items, setItems] = useState<any[]>([]);
  const [area, setArea] = useState("");
  const [q, setQ] = useState("");
  const [purchases, setPurchases] = useState<string[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const { data: session } = useSession();
  const { data: customer } = useCustomer();
  const activePlan = customer?.subscriptions?.[0]?.planId ?? "free";
  const isSubscriber = activePlan !== "free";

  const load = async () => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (area) params.area = area;
    if (q) params.q = q;
    const res = await getDocuments(params).catch(() => ({ items: [] }));
    setItems(res.items);
    setLoading(false);
  };

  useEffect(() => { load(); }, [area, q]);

  useEffect(() => {
    if (session) {
      getPurchases().then((r) => setPurchases(r.items.map((p: any) => p.documentId))).catch(() => {});
    }
  }, [session]);

  const canAccess = (doc: any) => {
    if (!doc.isPremium) return true;
    if (isSubscriber) return true;
    if (purchases.includes(doc.id)) return true;
    return false;
  };

  const handleBuy = async (doc: any) => {
    if (!session) { window.location.href = "/entrar"; return; }
    if (doc.priceInCents === 0) {
      // free model
      alert("Modelo gratuito! Acesse o link de download.");
      return;
    }
    setPurchasing(true);
    try {
      await createPurchase(doc.id);
      setPurchases((prev) => [...prev, doc.id]);
      setSelected(null);
      alert("Compra realizada com sucesso! O modelo está disponível em Meus Downloads.");
    } catch (err: any) {
      alert(err.message ?? "Erro ao realizar compra");
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold mb-1">Modelos de Peças</h2>
        <p className="text-muted-foreground text-sm">Petições, recursos e modelos em .docx prontos para editar.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar modelos..."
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

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <div key={i} className="h-56 rounded-xl bg-card border border-border animate-pulse" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <FileText size={40} className="text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Nenhum modelo encontrado</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((doc) => {
            const accessible = canAccess(doc);
            return (
              <div
                key={doc.id}
                className={`flex flex-col p-5 rounded-xl border card-hover cursor-pointer ${
                  doc.isPremium ? "bg-card border-[#F5A623]/10" : "bg-card border-border"
                }`}
                onClick={() => setSelected(doc)}
              >
                <div className="flex items-start justify-between mb-3">
                  <AreaBadge area={doc.areaOfLaw} />
                  <div className="flex items-center gap-2">
                    {doc.isPremium && !accessible && (
                      <span className="text-xs px-1.5 py-0.5 rounded-full border border-[#F5A623]/30 text-[#F5A623] flex items-center gap-1 premium-shine text-background font-bold">
                        <Crown size={9} /> Premium
                      </span>
                    )}
                    {accessible && (
                      <span className="text-xs text-primary flex items-center gap-1">
                        <Download size={11} /> Disponível
                      </span>
                    )}
                  </div>
                </div>

                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#F5A623]/10 text-[#F5A623] mb-3">
                  <FileText size={20} />
                </div>

                <h3 className="font-semibold text-sm leading-snug mb-1.5 line-clamp-2">{doc.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed flex-1 line-clamp-2 mb-3">{doc.description}</p>

                <div className="text-xs text-muted-foreground mb-3">
                  {DOC_TYPES[doc.documentType] ?? doc.documentType}
                </div>

                {/* Preview snippet */}
                {doc.preview && (
                  <div className="p-2.5 rounded-lg bg-secondary border border-border text-xs text-muted-foreground font-mono line-clamp-2 mb-3">
                    {doc.preview}
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Download size={11} /> {doc.downloadCount} downloads
                  </span>
                  <span className="font-bold text-sm" style={{ color: doc.priceInCents > 0 ? "#F5A623" : "var(--primary)" }}>
                    {doc.priceInCents > 0 ? `R$ ${(doc.priceInCents / 100).toFixed(2)}` : "Grátis"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Document Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-6 shadow-2xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AreaBadge area={selected.areaOfLaw} />
                  <span className="text-xs text-muted-foreground">{DOC_TYPES[selected.documentType] ?? selected.documentType}</span>
                </div>
                <h2 className="font-display font-bold text-lg">{selected.title}</h2>
              </div>
              <button onClick={() => setSelected(null)} className="text-muted-foreground hover:text-foreground text-xl leading-none">×</button>
            </div>

            <p className="text-sm text-muted-foreground mb-4">{selected.description}</p>

            {selected.preview && (
              <div className="mb-4">
                <p className="text-xs font-medium text-muted-foreground mb-2">Prévia do conteúdo:</p>
                <div className="p-3 rounded-lg bg-secondary border border-border text-xs font-mono text-muted-foreground leading-relaxed max-h-32 overflow-y-auto">
                  {selected.preview}
                  {!canAccess(selected) && <span className="text-muted-foreground">...</span>}
                </div>
              </div>
            )}

            {canAccess(selected) ? (
              <div className="space-y-3">
                <div className="p-3 rounded-lg border border-primary/20 bg-primary/5 text-sm text-primary flex items-center gap-2">
                  <Download size={16} /> Você tem acesso a este modelo!
                </div>
                {selected.fileKey ? (
                  <a
                    href={`/api/documents/${selected.id}/download`}
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-sm bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
                  >
                    <Download size={16} /> Baixar .docx
                  </a>
                ) : (
                  <div className="text-center text-sm text-muted-foreground py-3">
                    Arquivo em processamento. Disponível em breve.
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Valor</span>
                  <span className="font-bold text-lg" style={{ color: "#F5A623" }}>
                    {selected.priceInCents > 0 ? `R$ ${(selected.priceInCents / 100).toFixed(2)}` : "Grátis"}
                  </span>
                </div>
                {!session ? (
                  <a
                    href="/entrar"
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-sm bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
                  >
                    Entrar para acessar
                  </a>
                ) : (
                  <>
                    <button
                      onClick={() => handleBuy(selected)}
                      disabled={purchasing}
                      className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-50"
                      style={{ background: "#F5A623", color: "#0A0B0E" }}
                    >
                      {purchasing ? "Processando..." : <><ShoppingCart size={16} /> Comprar este modelo</>}
                    </button>
                    <div className="text-center text-xs text-muted-foreground">ou</div>
                    <a
                      href="/planos"
                      className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm border border-primary/30 text-primary hover:bg-primary/5 transition-colors"
                    >
                      <Crown size={14} /> Assinar para acesso total
                    </a>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
