import { Link, useLocation } from "wouter";
import { useSession } from "@/lib/auth";
import {
  LayoutDashboard, BookOpen, Scale, FileText, Star,
  Download, Settings, Users, BarChart3, Shield, LogOut, ChevronRight
} from "lucide-react";
import { authClient } from "@/lib/auth";
import { useState, useEffect } from "react";
import { getMyRole } from "@/lib/api";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/resumos", label: "Resumos", icon: BookOpen },
  { href: "/jurisprudencia", label: "Jurisprudência", icon: Scale },
  { href: "/modelos", label: "Modelos de Peças", icon: FileText },
  { href: "/favoritos", label: "Favoritos", icon: Star },
  { href: "/downloads", label: "Meus Downloads", icon: Download },
];

const adminItems = [
  { href: "/admin", label: "Dashboard Admin", icon: BarChart3 },
  { href: "/admin/conteudos", label: "Conteúdos", icon: BookOpen },
  { href: "/admin/jurisprudencias", label: "Jurisprudências", icon: Scale },
  { href: "/admin/documentos", label: "Documentos", icon: FileText },
  { href: "/admin/usuarios", label: "Usuários", icon: Users },
];

export function Sidebar() {
  const [location] = useLocation();
  const { data: session } = useSession();
  const [role, setRole] = useState<string>("visitor");
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (session?.user) {
      getMyRole().then((r) => setRole(r.role)).catch(() => {});
    }
  }, [session]);

  const handleSignOut = async () => {
    await authClient.signOut();
    window.location.href = "/";
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-full z-40 flex flex-col transition-all duration-200 border-r border-border`}
      style={{ width: collapsed ? 64 : 240, background: "var(--sidebar)" }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-border">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg, #00C9A7, #009B80)" }}>
          <Scale size={16} color="#0A0B0E" strokeWidth={2.5} />
        </div>
        {!collapsed && (
          <span className="font-display font-bold text-lg tracking-tight text-foreground">JurisPro</span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronRight size={16} className={`transition-transform ${collapsed ? "" : "rotate-180"}`} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <div className="px-2 space-y-0.5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = location === href || location.startsWith(href + "/");
            return (
              <Link key={href} href={href}>
                <a
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                  title={collapsed ? label : undefined}
                >
                  <Icon size={18} className="flex-shrink-0" />
                  {!collapsed && label}
                </a>
              </Link>
            );
          })}
        </div>

        {role === "admin" && (
          <div className="mt-6 px-2">
            {!collapsed && (
              <div className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
                Admin
              </div>
            )}
            <div className="space-y-0.5">
              {adminItems.map(({ href, label, icon: Icon }) => {
                const active = location === href || location.startsWith(href + "/");
                return (
                  <Link key={href} href={href}>
                    <a
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                        active
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                      }`}
                      title={collapsed ? label : undefined}
                    >
                      <Icon size={18} className="flex-shrink-0" />
                      {!collapsed && label}
                    </a>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* User */}
      <div className="border-t border-border p-3">
        {session?.user ? (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary-foreground" style={{ background: "var(--primary)" }}>
              {session.user.name?.[0]?.toUpperCase() ?? "U"}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{session.user.name}</div>
                <div className="text-xs text-muted-foreground truncate">{session.user.email}</div>
              </div>
            )}
            <button
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-destructive transition-colors flex-shrink-0"
              title="Sair"
            >
              <LogOut size={15} />
            </button>
          </div>
        ) : (
          <Link href="/entrar">
            <a className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground">
              <Shield size={16} />
              {!collapsed && "Entrar"}
            </a>
          </Link>
        )}
      </div>
    </aside>
  );
}
