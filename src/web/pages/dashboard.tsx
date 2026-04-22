import { useEffect, useState } from "react";
import { Link } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { StatCard } from "@/components/stat-card";
import { AreaBadge } from "@/components/area-badge";
import { getContents, getJurisprudences, getDocuments, getMe } from "@/lib/api";
import { BookOpen, Scale, FileText, Star, Crown, ArrowRight, Clock, Eye, Lock, TrendingUp } from "lucide-react";
import { useSession } from "@/lib/auth";

export default function Dashboard() {
  const { data: session } = useSession();
  const [contents, setContents] = useState<any[]>([]);
  const [juris, setJuris] = useState<any[]>([]);
  const [docs, setDocs] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getContents({ limit: "4" }),
      getJurisprudences({ limit: "3" }),
      getDocuments(),
      session ? getMe().catch(() => null) : Promise.resolve(null),
    ]).then(([c, j, d, me]) => {
      setContents(c.items);
      setJuris(j.items);
      setDocs(d.items.slice(0, 4));
      setProfile(me?.profile ?? null);
    }).finally(() => setLoading(false));
  }, [session]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const name = session?.user?.name?.split(" ")[0] ?? "Visitante";
  const role = profile?.role ?? "visitor";

  return (
    <AppLayout>
      {/* Welcome */}
      <div className="mb-8">
        <h2 className="font-display text-3xl font-bold mb-1">{greeting}, {name}! 👋</h2>
        <p className="text-muted-foreground text-sm">
          {role === "admin" ? "Painel de administrador ativo." : role === "subscriber" ? "Você tem acesso completo a todos os conteúdos." : "Explore os conteúdos gratuitos ou assine para acesso total."}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Resumos" value={loading ? "..." : "6"} icon={<BookOpen size={18} />} accent="teal" />
        <StatCard label="Jurisprudências" value={loading ? "..." : juris.length} icon={<Scale size={18} />} accent="purple" />
        <StatCard label="Modelos" value={loading ? "..." : docs.length} icon={<FileText size={18} />} accent="amber" />
        <StatCard label="Tendência" value="+12%" icon={<TrendingUp size={18} />} accent="teal" positive change="esta semana" />
      </div>

      {/* Premium banner for free users */}
      {role === "visitor" && !loading && (
        <div className="mb-8 p-5 rounded-xl border border-[#F5A623]/30 bg-[#F5A623]/5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#F5A623]/20 text-[#F5A623] flex-shrink-0">
            <Crown size={20} />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-sm">Desbloqueie todo o conteúdo</p>
            <p className="text-xs text-muted-foreground mt-0.5">Acesse resumos premium, modelos completos e muito mais por R$ 29/mês.</p>
          </div>
          <Link href="/planos">
            <a className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold flex-shrink-0 transition-all"
              style={{ background: "#F5A623", color: "#0A0B0E" }}>
              Assinar <Crown size={14} />
            </a>
          </Link>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {/* Recent contents */}
        <div className="md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-base">Últimos Resumos</h3>
            <Link href="/resumos">
              <a className="text-xs text-primary flex items-center gap-1 hover:underline">Ver todos <ArrowRight size={12} /></a>
            </Link>
          </div>
          <div className="space-y-3">
            {loading ? Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-20 rounded-xl bg-card border border-border animate-pulse" />
            )) : contents.map((c) => (
              <Link key={c.id} href={`/resumos/${c.slug}`}>
                <a className="flex items-start gap-4 p-4 rounded-xl bg-card border border-border card-hover cursor-pointer block">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-primary/10 text-primary flex-shrink-0 mt-0.5">
                    <BookOpen size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm truncate">{c.title}</span>
                      {c.isPremium && <Lock size={12} className="text-[#F5A623] flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{c.summary}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <AreaBadge area={c.areaOfLaw} size="sm" />
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Eye size={10} /> {c.viewCount}
                      </span>
                    </div>
                  </div>
                </a>
              </Link>
            ))}
          </div>
        </div>

        {/* Sidebar: Jurisprudências recentes */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-base">Jurisprudência Recente</h3>
            <Link href="/jurisprudencia">
              <a className="text-xs text-primary flex items-center gap-1 hover:underline">Ver todas <ArrowRight size={12} /></a>
            </Link>
          </div>
          <div className="space-y-3">
            {loading ? Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-24 rounded-xl bg-card border border-border animate-pulse" />
            )) : juris.map((j) => (
              <Link key={j.id} href={`/jurisprudencia/${j.id}`}>
                <a className="block p-4 rounded-xl bg-card border border-border card-hover cursor-pointer">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-secondary text-primary">{j.court}</span>
                    <AreaBadge area={j.areaOfLaw} size="sm" />
                  </div>
                  <p className="text-sm font-medium line-clamp-2 leading-snug">{j.title}</p>
                  {j.judgedAt && (
                    <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                      <Clock size={10} /> {new Date(j.judgedAt).toLocaleDateString("pt-BR")}
                    </p>
                  )}
                </a>
              </Link>
            ))}
          </div>

          {/* Docs promo */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-base">Modelos em Destaque</h3>
              <Link href="/modelos">
                <a className="text-xs text-primary flex items-center gap-1 hover:underline">Ver todos <ArrowRight size={12} /></a>
              </Link>
            </div>
            <div className="space-y-2">
              {docs.slice(0, 3).map((d) => (
                <Link key={d.id} href={`/modelos/${d.slug}`}>
                  <a className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border card-hover cursor-pointer">
                    <FileText size={14} className="text-[#F5A623] flex-shrink-0" />
                    <span className="text-xs font-medium flex-1 truncate">{d.title}</span>
                    <span className="text-xs font-bold" style={{ color: d.priceInCents > 0 ? "#F5A623" : "var(--primary)" }}>
                      {d.priceInCents > 0 ? `R$ ${(d.priceInCents / 100).toFixed(0)}` : "Grátis"}
                    </span>
                  </a>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
