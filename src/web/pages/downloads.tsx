import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { getPurchases, getDocuments } from "@/lib/api";
import { Download, FileText, Clock } from "lucide-react";
import { AreaBadge } from "@/components/area-badge";
import { useSession } from "@/lib/auth";

export default function Downloads() {
  const [purchases, setPurchases] = useState<any[]>([]);
  const [docs, setDocs] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const { data: session } = useSession();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!session) { navigate("/entrar"); return; }
    Promise.all([getPurchases(), getDocuments()]).then(([p, d]) => {
      setPurchases(p.items);
      const docMap: Record<string, any> = {};
      d.items.forEach((doc: any) => { docMap[doc.id] = doc; });
      setDocs(docMap);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [session]);

  return (
    <AppLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold mb-1">Meus Downloads</h2>
        <p className="text-muted-foreground text-sm">Modelos que você adquiriu. Baixe sempre que precisar.</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array(3).fill(0).map((_, i) => <div key={i} className="h-20 rounded-xl bg-card border border-border animate-pulse" />)}
        </div>
      ) : purchases.length === 0 ? (
        <div className="text-center py-20">
          <Download size={40} className="text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground mb-2">Nenhuma compra ainda</p>
          <a href="/modelos" className="text-sm text-primary hover:underline">Ver modelos disponíveis →</a>
        </div>
      ) : (
        <div className="max-w-2xl space-y-3">
          {purchases.map((purchase) => {
            const doc = docs[purchase.documentId];
            return (
              <div key={purchase.id} className="flex items-center gap-4 p-5 rounded-xl bg-card border border-border">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#F5A623]/10 text-[#F5A623] flex-shrink-0">
                  <FileText size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{doc?.title ?? "Modelo"}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {doc && <AreaBadge area={doc.areaOfLaw} size="sm" />}
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock size={10} /> {new Date(purchase.createdAt * 1000).toLocaleDateString("pt-BR")}
                    </span>
                    <span className="text-xs font-bold text-primary">
                      R$ {(purchase.amountInCents / 100).toFixed(2)}
                    </span>
                  </div>
                </div>
                {doc?.fileKey ? (
                  <a
                    href={`/api/documents/${purchase.documentId}/download`}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-primary/10 text-primary hover:bg-primary/20 transition-colors flex-shrink-0"
                  >
                    <Download size={13} /> Baixar
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">Em breve</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
