import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Scale, Mail, Lock, Eye, EyeOff, User, ArrowRight } from "lucide-react";
import { authClient } from "@/lib/auth";
import { ensureProfile } from "@/lib/api";

export default function SignUp() {
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) { setError("Senha deve ter pelo menos 6 caracteres."); return; }
    setLoading(true);
    try {
      const res = await authClient.signUp.email({ email, password, name });
      if (res.error) throw new Error(res.error.message ?? "Erro ao criar conta");
      await ensureProfile().catch(() => {});
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message ?? "Erro ao criar conta. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen hero-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/">
            <a className="inline-flex items-center gap-2.5 mb-6">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #00C9A7, #009B80)" }}>
                <Scale size={20} color="#0A0B0E" strokeWidth={2.5} />
              </div>
              <span className="font-display font-bold text-xl">JurisPro</span>
            </a>
          </Link>
          <h1 className="font-display text-3xl font-bold mb-2">Criar conta gratuita</h1>
          <p className="text-muted-foreground">Comece agora, sem cartão de crédito</p>
        </div>

        {/* Form */}
        <div className="bg-card border border-border rounded-2xl p-8">
          {error && (
            <div className="mb-6 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Nome completo</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-secondary border border-border focus:border-primary/40 focus:outline-none text-sm transition-colors"
                  placeholder="João da Silva"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">E-mail</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-secondary border border-border focus:border-primary/40 focus:outline-none text-sm transition-colors"
                  placeholder="seu@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Senha</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-10 py-3 rounded-lg bg-secondary border border-border focus:border-primary/40 focus:outline-none text-sm transition-colors"
                  placeholder="Mínimo 6 caracteres"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all glow-teal-btn disabled:opacity-50"
              style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
            >
              {loading ? "Criando conta..." : <>Criar conta gratuita <ArrowRight size={16} /></>}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            Ao criar uma conta, você concorda com nossos{" "}
            <a href="#" className="text-primary hover:underline">Termos de Uso</a>.
          </p>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Já tem conta?{" "}
            <Link href="/entrar">
              <a className="text-primary hover:underline font-medium">Entrar</a>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
