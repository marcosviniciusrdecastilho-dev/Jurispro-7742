import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { getAdminUsers, updateUserRole, promoteAdmin, getMe } from "@/lib/api";
import { Users, Shield, Crown, User } from "lucide-react";
import { useSession } from "@/lib/auth";

const ROLE_LABELS: Record<string, string> = { visitor: "Visitante", subscriber: "Assinante", admin: "Admin" };
const ROLE_COLORS: Record<string, string> = {
  visitor: "text-muted-foreground bg-secondary",
  subscriber: "text-[#F5A623] bg-[#F5A623]/10",
  admin: "text-primary bg-primary/10",
};

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [myUserId, setMyUserId] = useState("");
  const [msg, setMsg] = useState("");
  const { data: session } = useSession();
  const [promoteId, setPromoteId] = useState("");

  useEffect(() => {
    getAdminUsers().then((r) => { setUsers(r.users); setLoading(false); }).catch(() => setLoading(false));
    if (session) {
      getMe().then((r) => setMyUserId(r.user.id)).catch(() => {});
    }
  }, [session]);

  const handleRoleChange = async (userId: string, role: string) => {
    try {
      await updateUserRole(userId, role);
      setUsers((prev) => prev.map((u) => u.userId === userId ? { ...u, role } : u));
      setMsg("Papel atualizado!");
      setTimeout(() => setMsg(""), 3000);
    } catch (err: any) { setMsg(err.message ?? "Erro"); }
  };

  const handlePromote = async () => {
    if (!promoteId) return;
    try {
      await promoteAdmin(promoteId);
      setMsg("Usuário promovido a admin! Recarregue a página.");
    } catch (err: any) { setMsg(err.message ?? "Erro"); }
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold mb-1">Gerenciar Usuários</h2>
        <p className="text-muted-foreground text-sm">{users.length} usuários cadastrados.</p>
      </div>

      {msg && <div className="mb-4 p-3 rounded-lg border border-primary/20 bg-primary/5 text-sm text-primary">{msg}</div>}

      {/* Promote by ID */}
      <div className="mb-6 p-4 rounded-xl bg-card border border-border">
        <h3 className="text-sm font-semibold mb-3">Promover usuário a Admin por ID</h3>
        <div className="flex gap-3">
          <input
            value={promoteId}
            onChange={(e) => setPromoteId(e.target.value)}
            placeholder="ID do usuário (ex: seu próprio ID)"
            className="flex-1 px-3 py-2 rounded-lg bg-secondary border border-border focus:outline-none text-sm font-mono"
          />
          <button onClick={handlePromote} className="px-4 py-2 rounded-lg text-sm font-semibold bg-primary text-primary-foreground hover:opacity-90">
            Promover
          </button>
        </div>
        {session && (
          <p className="text-xs text-muted-foreground mt-2">Seu ID: <span className="font-mono text-foreground">{session.user.id}</span></p>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">{Array(5).fill(0).map((_, i) => <div key={i} className="h-16 rounded-xl bg-card border border-border animate-pulse" />)}</div>
      ) : (
        <div className="space-y-3">
          {users.map((user) => (
            <div key={user.id} className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}>
                {(user.name?.[0] ?? user.email?.[0] ?? "?").toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{user.name ?? "Sem nome"}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_COLORS[user.role] ?? "text-muted-foreground bg-secondary"}`}>
                  {ROLE_LABELS[user.role] ?? user.role}
                </span>
                {user.userId !== myUserId && (
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.userId, e.target.value)}
                    className="text-xs px-2 py-1.5 rounded-lg bg-secondary border border-border focus:outline-none"
                  >
                    <option value="visitor">Visitante</option>
                    <option value="subscriber">Assinante</option>
                    <option value="admin">Admin</option>
                  </select>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
