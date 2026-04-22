import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { AreaBadge } from "@/components/area-badge";
import { getContents, createContent, updateContent, deleteContent } from "@/lib/api";
import { Plus, Trash2, Edit2, Eye, Lock, ChevronDown } from "lucide-react";

const AREAS = ["penal", "civil", "constitucional", "administrativo", "trabalho", "tributario"];

const EMPTY_FORM = { title: "", summary: "", body: "", areaOfLaw: "civil", isPremium: false };

export default function AdminContents() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>(EMPTY_FORM);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const load = () => {
    getContents({ limit: "100" }).then((r) => { setItems(r.items); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      if (editId) {
        await updateContent(editId, form);
        setMsg("Conteúdo atualizado!");
      } else {
        await createContent(form);
        setMsg("Conteúdo criado!");
      }
      setShowForm(false);
      setForm(EMPTY_FORM);
      setEditId(null);
      load();
    } catch (err: any) {
      setMsg(err.message ?? "Erro");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: any) => {
    setForm({ title: item.title, summary: item.summary, body: item.body ?? "", areaOfLaw: item.areaOfLaw, isPremium: item.isPremium });
    setEditId(item.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Deletar este conteúdo?")) return;
    await deleteContent(id);
    load();
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold mb-1">Gerenciar Resumos</h2>
          <p className="text-muted-foreground text-sm">{items.length} resumos no banco de dados.</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setForm(EMPTY_FORM); setEditId(null); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
        >
          <Plus size={16} /> Novo Resumo
        </button>
      </div>

      {msg && (
        <div className="mb-4 p-3 rounded-lg border border-primary/20 bg-primary/5 text-sm text-primary">{msg}</div>
      )}

      {showForm && (
        <div className="mb-6 p-6 rounded-xl bg-card border border-border">
          <h3 className="font-semibold mb-4">{editId ? "Editar Resumo" : "Novo Resumo"}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Título *</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                  className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary/40 focus:outline-none text-sm"
                  placeholder="Título do resumo"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Área do Direito *</label>
                <select
                  value={form.areaOfLaw}
                  onChange={(e) => setForm({ ...form, areaOfLaw: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary/40 focus:outline-none text-sm"
                >
                  {AREAS.map((a) => <option key={a} value={a}>{a.charAt(0).toUpperCase() + a.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Resumo (sumário) *</label>
              <textarea
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                required rows={2}
                className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary/40 focus:outline-none text-sm resize-y"
                placeholder="Breve descrição do conteúdo..."
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Corpo do resumo (Markdown) *</label>
              <textarea
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                required rows={8}
                className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary/40 focus:outline-none text-sm resize-y font-mono text-xs"
                placeholder="# Título&#10;## Seção&#10;Conteúdo em markdown..."
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPremium}
                  onChange={(e) => setForm({ ...form, isPremium: e.target.checked })}
                  className="w-4 h-4 rounded"
                />
                <span className="text-sm">Conteúdo Premium</span>
              </label>
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-primary text-primary-foreground disabled:opacity-50">
                {saving ? "Salvando..." : editId ? "Salvar alterações" : "Criar resumo"}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); }} className="px-5 py-2.5 rounded-lg text-sm border border-border hover:bg-secondary">
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">{Array(4).fill(0).map((_, i) => <div key={i} className="h-16 rounded-xl bg-card border border-border animate-pulse" />)}</div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm truncate">{item.title}</span>
                  {item.isPremium && <Lock size={12} className="text-[#F5A623] flex-shrink-0" />}
                </div>
                <div className="flex items-center gap-2">
                  <AreaBadge area={item.areaOfLaw} size="sm" />
                  <span className="text-xs text-muted-foreground flex items-center gap-1"><Eye size={10} /> {item.viewCount}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => handleEdit(item)} className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
                  <Edit2 size={14} />
                </button>
                <button onClick={() => handleDelete(item.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
