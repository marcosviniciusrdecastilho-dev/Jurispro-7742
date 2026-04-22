import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { StatCard } from "@/components/stat-card";
import { getAdminStats, seedData } from "@/lib/api";
import { Users, BookOpen, Scale, FileText, ShoppingCart, TrendingUp, RefreshCw, Database } from "lucide-react";
import { useSession } from "@/lib/auth";
import { useLocation } from "wouter";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState("");
  const { data: session } = useSession();
  const [, navigate] = useLocation();

  useEffect(() => {
    getAdminStats()
      .then((s) => { setStats(s); setLoading(false); })
      .catch(() => { navigate("/dashboard"); });
  }, []);

  const handleSeed = async () => {
    setSeeding(true);
    setSeedMsg("");
    try {
      const res = await seedData();
      setSeedMsg(res.message ?? "Dados inseridos!");
      const s = await getAdminStats();
      setStats(s);
    } catch (err: any) {
      setSeedMsg(err.message ?? "Erro ao inserir dados");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold mb-1">Painel Administrativo</h2>
          <p className="text-muted-foreground text-sm">Métricas e gestão da plataforma JurisPro.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-border bg-secondary hover:bg-card transition-colors disabled:opacity-50"
          >
            {seeding ? <RefreshCw size={14} className="animate-spin" /> : <Database size={14} />}
            Inserir dados de exemplo
          </button>
        </div>
      </div>

      {seedMsg && (
        <div className="mb-6 p-3 rounded-lg border border-primary/20 bg-primary/5 text-sm text-primary">
          {seedMsg}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array(8).fill(0).map((_, i) => <div key={i} className="h-28 rounded-xl bg-card border border-border animate-pulse" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard label="Total de Usuários" value={stats.totalUsers} icon={<Users size={18} />} accent="teal" />
            <StatCard label="Assinantes" value={stats.subscribers} icon={<TrendingUp size={18} />} accent="amber" />
            <StatCard label="Resumos" value={stats.totalContents} icon={<BookOpen size={18} />} accent="purple" />
            <StatCard label="Jurisprudências" value={stats.totalJurisprudences} icon={<Scale size={18} />} accent="teal" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            <StatCard label="Modelos de Peças" value={stats.totalDocuments} icon={<FileText size={18} />} accent="amber" />
            <StatCard label="Total de Compras" value={stats.totalPurchases} icon={<ShoppingCart size={18} />} accent="teal" />
            <StatCard
              label="Receita Total"
              value={`R$ ${(stats.revenueInCents / 100).toFixed(2)}`}
              icon={<TrendingUp size={18} />}
              accent="amber"
            />
          </div>

          {/* Quick links */}
          <div className="grid md:grid-cols-4 gap-4">
            {[
              { href: "/admin/conteudos", label: "Gerenciar Resumos", icon: <BookOpen size={20} />, color: "text-primary", bg: "bg-primary/10" },
              { href: "/admin/jurisprudencias", label: "Gerenciar Jurisprudências", icon: <Scale size={20} />, color: "text-[#A78BFA]", bg: "bg-[#A78BFA]/10" },
              { href: "/admin/documentos", label: "Gerenciar Modelos", icon: <FileText size={20} />, color: "text-[#F5A623]", bg: "bg-[#F5A623]/10" },
              { href: "/admin/usuarios", label: "Gerenciar Usuários", icon: <Users size={20} />, color: "text-[#34D399]", bg: "bg-[#34D399]/10" },
            ].map((item) => (
              <a key={item.href} href={item.href} className="flex flex-col items-center gap-3 p-5 rounded-xl bg-card border border-border card-hover text-center">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.bg} ${item.color}`}>
                  {item.icon}
                </div>
                <span className="text-sm font-medium">{item.label}</span>
              </a>
            ))}
          </div>
        </>
      )}
    </AppLayout>
  );
}
