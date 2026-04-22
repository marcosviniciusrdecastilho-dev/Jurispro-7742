import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { AreaBadge } from "@/components/area-badge";
import { getJurisprudences, createJurisprudence, deleteJurisprudence } from "@/lib/api";
import { Plus, Trash2 } from "lucide-react";

const AREAS = ["penal", "civil", "constitucional", "administrativo", "trabalho", "tributario"];
const COURTS = ["STF", "STJ", "TST", "STM", "TRF1", "TRF2", "TRF3", "TRF4", "TRF5", "TJ-SP", "TJ-RJ", "TJ-MG", "TJ-RS", "TJ-PR", "TJ-BA"];
const EMPTY = { court: "STF", processNumber: "", rapporteur: "", title: "", ementa: "", body: "", areaOfLaw: "civil", judgedAt: "", sourceUrl: "" };

export default function AdminJurisprudences() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const load = () => getJurisprudences({ limit: "100" }).then((r) => { setItems(r.items); setLoading(false); });
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      await createJurisprudence({ ...form, judgedAt: form.judgedAt || null });
      setMsg("Jurisprudência adicionada!");
      setShowForm(false);
      setForm(EMPTY);
      load();
    } catch (err: any) { setMsg(err.message ?? "Erro"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Deletar esta jurisprudência?")) return;
    await deleteJurisprudence(id);
    load();
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold mb-1">Gerenciar Jurisprudências</h2>
          <p className="text-muted-foreground text-sm">{items.length} jurisprudências cadastradas.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-primary text-primary-foreground hover:opacity-90">
          <Plus size={16} /> Nova Jurisprudência
        </button>
      </div>

      {msg && <div className="mb-4 p-3 rounded-lg border border-primary/20 bg-primary/5 text-sm text-primary">{msg}</div>}

      {showForm && (
        <div className="mb-6 p-6 rounded-xl bg-card border border-border">
          <h3 className="font-semibold mb-4">Nova Jurisprudência</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Tribunal *</label>
                <select value={form.court} onChange={(e) => setForm({ ...form, court: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm">
                  {COURTS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Área do Direito *</label>
                <select value={form.areaOfLaw} onChange={(e) => setForm({ ...form, areaOfLaw: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm">
                  {AREAS.map((a) => <option key={a} value={a}>{a.charAt(0).toUpperCase() + a.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Data do Julgamento</label>
                <input type="date" value={form.judgedAt} onChange={(e) => setForm({ ...form, judgedAt: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm" />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Nº do Processo</label>
                <input value={form.processNumber} onChange={(e) => setForm({ ...form, processNumber: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm font-mono" placeholder="RE 000.000/SP" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Relator</label>
                <input value={form.rapporteur} onChange={(e) => setForm({ ...form, rapporteur: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm" placeholder="Min. Nome do Relator" />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Título *</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Ementa *</label>
              <textarea value={form.ementa} onChange={(e) => setForm({ ...form, ementa: e.target.value })} required rows={4} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm resize-y" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Corpo (decisão completa)</label>
              <textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} rows={3} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm resize-y" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">URL do Tribunal</label>
              <input type="url" value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm" placeholder="https://portal.stf.jus.br/..." />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-primary text-primary-foreground disabled:opacity-50">
                {saving ? "Salvando..." : "Adicionar"}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 rounded-lg text-sm border border-border hover:bg-secondary">Cancelar</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="space-y-3">{Array(4).fill(0).map((_, i) => <div key={i} className="h-16 rounded-xl bg-card border border-border animate-pulse" />)}</div> : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border">
              <div className="px-2 py-1 rounded text-xs font-bold bg-primary/10 text-primary flex-shrink-0">{item.court}</div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{item.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <AreaBadge area={item.areaOfLaw} size="sm" />
                  {item.rapporteur && <span className="text-xs text-muted-foreground truncate">{item.rapporteur}</span>}
                </div>
              </div>
              <button onClick={() => handleDelete(item.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors flex-shrink-0">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
