import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { AreaBadge } from "@/components/area-badge";
import { getDocuments, createDocument, updateDocument, deleteDocument } from "@/lib/api";
import { Plus, Trash2, Edit2, Crown, Download } from "lucide-react";

const AREAS = ["penal", "civil", "constitucional", "administrativo", "trabalho", "tributario"];
const DOC_TYPES = [
  { value: "peticao_inicial", label: "Petição Inicial" },
  { value: "recurso", label: "Recurso" },
  { value: "contestacao", label: "Contestação" },
  { value: "habeas_corpus", label: "Habeas Corpus" },
  { value: "mandado_seguranca", label: "Mandado de Segurança" },
  { value: "outros", label: "Outros" },
];
const EMPTY = { title: "", description: "", preview: "", areaOfLaw: "civil", documentType: "peticao_inicial", priceInCents: 0, isPremium: false, fileName: "", fileKey: "" };

export default function AdminDocuments() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>(EMPTY);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const load = () => getDocuments().then((r) => { setItems(r.items); setLoading(false); });
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const data = { ...form, priceInCents: parseInt(form.priceInCents) || 0 };
      if (editId) { await updateDocument(editId, data); setMsg("Documento atualizado!"); }
      else { await createDocument(data); setMsg("Documento criado!"); }
      setShowForm(false); setForm(EMPTY); setEditId(null); load();
    } catch (err: any) { setMsg(err.message ?? "Erro"); }
    finally { setSaving(false); }
  };

  const handleEdit = (item: any) => {
    setForm({ title: item.title, description: item.description, preview: item.preview ?? "", areaOfLaw: item.areaOfLaw, documentType: item.documentType, priceInCents: item.priceInCents, isPremium: item.isPremium, fileName: item.fileName ?? "", fileKey: item.fileKey ?? "" });
    setEditId(item.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Deletar este documento?")) return;
    await deleteDocument(id);
    load();
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold mb-1">Gerenciar Modelos</h2>
          <p className="text-muted-foreground text-sm">{items.length} modelos cadastrados.</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setForm(EMPTY); setEditId(null); }} className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-primary text-primary-foreground hover:opacity-90">
          <Plus size={16} /> Novo Modelo
        </button>
      </div>

      {msg && <div className="mb-4 p-3 rounded-lg border border-primary/20 bg-primary/5 text-sm text-primary">{msg}</div>}

      {showForm && (
        <div className="mb-6 p-6 rounded-xl bg-card border border-border">
          <h3 className="font-semibold mb-4">{editId ? "Editar Modelo" : "Novo Modelo"}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Título *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Tipo de Peça *</label>
                <select value={form.documentType} onChange={(e) => setForm({ ...form, documentType: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm">
                  {DOC_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Área do Direito *</label>
                <select value={form.areaOfLaw} onChange={(e) => setForm({ ...form, areaOfLaw: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm">
                  {AREAS.map((a) => <option key={a} value={a}>{a.charAt(0).toUpperCase() + a.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Preço (centavos)</label>
                <input type="number" min="0" value={form.priceInCents} onChange={(e) => setForm({ ...form, priceInCents: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm" placeholder="1500 = R$ 15,00" />
              </div>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isPremium} onChange={(e) => setForm({ ...form, isPremium: e.target.checked })} className="w-4 h-4 rounded" />
                  <span className="text-sm">Conteúdo Premium</span>
                </label>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Descrição *</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required rows={2} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm resize-y" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Prévia do documento (primeiras linhas)</label>
              <textarea value={form.preview} onChange={(e) => setForm({ ...form, preview: e.target.value })} rows={3} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm resize-y font-mono text-xs" placeholder="EXMO(A) SR(A)..." />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Nome do arquivo (.docx)</label>
                <input value={form.fileName} onChange={(e) => setForm({ ...form, fileName: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm" placeholder="peticao-danos-morais.docx" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Chave do arquivo (Storage)</label>
                <input value={form.fileKey} onChange={(e) => setForm({ ...form, fileKey: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:outline-none text-sm font-mono text-xs" placeholder="documents/nome-do-arquivo.docx" />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-primary text-primary-foreground disabled:opacity-50">
                {saving ? "Salvando..." : editId ? "Salvar alterações" : "Criar modelo"}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); }} className="px-5 py-2.5 rounded-lg text-sm border border-border hover:bg-secondary">Cancelar</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="space-y-3">{Array(4).fill(0).map((_, i) => <div key={i} className="h-16 rounded-xl bg-card border border-border animate-pulse" />)}</div> : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm truncate">{item.title}</span>
                  {item.isPremium && <Crown size={12} className="text-[#F5A623] flex-shrink-0" />}
                </div>
                <div className="flex items-center gap-2">
                  <AreaBadge area={item.areaOfLaw} size="sm" />
                  <span className="text-xs font-bold" style={{ color: item.priceInCents > 0 ? "#F5A623" : "var(--primary)" }}>
                    {item.priceInCents > 0 ? `R$ ${(item.priceInCents / 100).toFixed(2)}` : "Grátis"}
                  </span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1"><Download size={10} /> {item.downloadCount}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => handleEdit(item)} className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"><Edit2 size={14} /></button>
                <button onClick={() => handleDelete(item.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
