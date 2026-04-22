import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { AreaBadge } from "@/components/area-badge";
import { getFavorites, toggleFavorite } from "@/lib/api";
import { Star, BookOpen, Scale, FileText, Trash2 } from "lucide-react";
import { useSession } from "@/lib/auth";

const CATEGORY_LABELS: Record<string, string> = {
  content: "Resumo",
  jurisprudence: "Jurisprudência",
  legal_document: "Modelo",
};

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  content: <BookOpen size={16} />,
  jurisprudence: <Scale size={16} />,
  legal_document: <FileText size={16} />,
};

export default function Favorites() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { data: session } = useSession();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!session) { navigate("/entrar"); return; }
    getFavorites().then((r) => {
      setItems(r.items);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [session]);

  const handleRemove = async (item: any) => {
    await toggleFavorite(item.itemType, item.itemId);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold mb-1">Favoritos</h2>
        <p className="text-muted-foreground text-sm">Seus conteúdos salvos para acesso rápido.</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array(4).fill(0).map((_, i) => <div key={i} className="h-16 rounded-xl bg-card border border-border animate-pulse" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <Star size={40} className="text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground mb-2">Nenhum favorito ainda</p>
          <p className="text-xs text-muted-foreground">Marque resumos, jurisprudências e modelos como favorito para vê-los aqui.</p>
        </div>
      ) : (
        <div className="space-y-3 max-w-2xl">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#F5A623]/10 text-[#F5A623] flex-shrink-0">
                {CATEGORY_ICONS[item.itemType] ?? <Star size={16} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                    {CATEGORY_LABELS[item.itemType] ?? item.itemType}
                  </span>
                </div>
                <p className="text-sm font-medium truncate text-muted-foreground">{item.itemId}</p>
              </div>
              <button
                onClick={() => handleRemove(item)}
                className="text-muted-foreground hover:text-destructive transition-colors p-1.5"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
