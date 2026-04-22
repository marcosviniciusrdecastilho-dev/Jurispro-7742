import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { AreaBadge } from "@/components/area-badge";
import { getContent } from "@/lib/api";
import { ArrowLeft, Lock, Crown, Eye, Star, BookOpen } from "lucide-react";
import { toggleFavorite, getFavorites } from "@/lib/api";
import { useSession } from "@/lib/auth";

function renderMarkdown(text: string) {
  return text
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(.+)$/gm, (line) => line.startsWith('<') ? line : `<p>${line}</p>`);
}

export default function ContentDetail() {
  const params = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [favorited, setFavorited] = useState(false);
  const { data: session } = useSession();

  useEffect(() => {
    getContent(params.slug).then((data) => {
      setItem(data);
      setLoading(false);
    }).catch(() => { setLoading(false); });

    if (session) {
      getFavorites().then((r) => {
        // will check after item loads
      });
    }
  }, [params.slug, session]);

  useEffect(() => {
    if (item && session) {
      getFavorites().then((r) => {
        setFavorited(r.items.some((f: any) => f.itemId === item.id));
      }).catch(() => {});
    }
  }, [item, session]);

  const handleFavorite = async () => {
    if (!session || !item) return;
    const res = await toggleFavorite("content", item.id).catch(() => null);
    if (res) setFavorited(res.favorited);
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="max-w-3xl mx-auto">
          <div className="h-8 w-32 bg-card rounded animate-pulse mb-6" />
          <div className="h-64 bg-card rounded-xl animate-pulse" />
        </div>
      </AppLayout>
    );
  }

  if (!item) {
    return (
      <AppLayout>
        <div className="text-center py-20">
          <BookOpen size={40} className="text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Resumo não encontrado</p>
          <button onClick={() => navigate("/resumos")} className="mt-4 text-primary hover:underline text-sm">
            Voltar para resumos
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <button onClick={() => navigate("/resumos")} className="flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm mb-6 transition-colors">
          <ArrowLeft size={16} /> Voltar para resumos
        </button>

        <div className="bg-card border border-border rounded-2xl p-8">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <AreaBadge area={item.areaOfLaw} />
                {item.isPremium && (
                  <span className="text-xs px-2 py-0.5 rounded-full border border-[#F5A623]/30 text-[#F5A623] flex items-center gap-1">
                    <Crown size={10} /> Premium
                  </span>
                )}
              </div>
              <h1 className="font-display text-2xl md:text-3xl font-bold leading-tight">{item.title}</h1>
              <p className="text-muted-foreground text-sm mt-3 leading-relaxed">{item.summary}</p>
            </div>
            {session && (
              <button
                onClick={handleFavorite}
                className={`flex-shrink-0 p-2.5 rounded-xl border transition-all ${
                  favorited ? "border-[#F5A623]/30 bg-[#F5A623]/10 text-[#F5A623]" : "border-border bg-secondary text-muted-foreground hover:text-[#F5A623]"
                }`}
              >
                <Star size={18} fill={favorited ? "currentColor" : "none"} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-4 pb-6 border-b border-border text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Eye size={12} /> {item.viewCount} leituras</span>
            {item.publishedAt && <span>{new Date(item.publishedAt).toLocaleDateString("pt-BR")}</span>}
          </div>

          {/* Content */}
          <div className="mt-6">
            {item.locked ? (
              <div>
                <div className="relative overflow-hidden">
                  <div
                    className="prose-dark text-sm leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown((item.summary || "").substring(0, 300) + "...") }}
                  />
                  <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-card to-transparent" />
                </div>
                <div className="mt-6 p-6 rounded-xl border border-[#F5A623]/30 bg-[#F5A623]/5 text-center">
                  <Lock size={32} className="text-[#F5A623] mx-auto mb-3" />
                  <h3 className="font-display font-bold text-lg mb-2">Conteúdo Premium</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Assine o JurisPro para acessar este resumo completo e centenas de outros conteúdos.
                  </p>
                  <a
                    href="/planos"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all"
                    style={{ background: "#F5A623", color: "#0A0B0E" }}
                  >
                    <Crown size={16} /> Assinar por R$ 29/mês
                  </a>
                </div>
              </div>
            ) : (
              <div
                className="prose-dark text-sm leading-relaxed"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(item.body ?? "") }}
              />
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
