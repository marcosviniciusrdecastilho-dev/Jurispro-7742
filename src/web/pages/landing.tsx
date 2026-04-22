import { Link } from "wouter";
import { Scale, BookOpen, FileText, Crown, ArrowRight, CheckCircle, Star, Users, Zap } from "lucide-react";

const features = [
  {
    icon: <BookOpen size={22} />,
    title: "Resumos Jurídicos",
    desc: "Centenas de resumos por área do direito — Penal, Civil, Constitucional e mais. Atualizados por especialistas.",
  },
  {
    icon: <Scale size={22} />,
    title: "Banco de Jurisprudência",
    desc: "STF, STJ, TST e Tribunais Estaduais. Ementa completa, relator e número do processo.",
  },
  {
    icon: <FileText size={22} />,
    title: "Modelos de Peças",
    desc: "Petições iniciais, recursos, contestações e muito mais. Baixe em .docx e edite diretamente.",
  },
];

const plans = [
  {
    name: "Gratuito",
    price: "R$ 0",
    period: "/mês",
    desc: "Para explorar a plataforma",
    features: ["Resumos básicos", "Jurisprudências públicas", "Visualização parcial de modelos", "Busca global"],
    cta: "Começar Grátis",
    href: "/cadastro",
    highlight: false,
  },
  {
    name: "Assinante",
    price: "R$ 29",
    period: "/mês",
    desc: "Acesso completo ilimitado",
    features: ["Todos os resumos + premium", "Download PDF de resumos", "Modelos de peças completos", "Novas jurisprudências", "Favoritos ilimitados", "Suporte prioritário"],
    cta: "Assinar Agora",
    href: "/cadastro",
    highlight: true,
  },
];

const stats = [
  { label: "Resumos", value: "500+" },
  { label: "Jurisprudências", value: "2.000+" },
  { label: "Modelos de Peças", value: "150+" },
  { label: "Usuários Ativos", value: "8.000+" },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-border/50 bg-background/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #00C9A7, #009B80)" }}>
              <Scale size={16} color="#0A0B0E" strokeWidth={2.5} />
            </div>
            <span className="font-display font-bold text-lg">JurisPro</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#recursos" className="hover:text-foreground transition-colors">Recursos</a>
            <a href="#planos" className="hover:text-foreground transition-colors">Planos</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/entrar">
              <a className="text-sm text-muted-foreground hover:text-foreground transition-colors px-4 py-2">Entrar</a>
            </Link>
            <Link href="/cadastro">
              <a className="text-sm font-medium px-4 py-2 rounded-lg transition-all glow-teal-btn"
                style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}>
                Começar Grátis
              </a>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero-bg noise relative pt-32 pb-24 px-6 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-medium mb-8">
            <Zap size={12} />
            Plataforma Jurídica #1 do Brasil
          </div>
          <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight">
            O poder do Direito
            <span className="block text-primary">na sua mão.</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Resumos jurídicos, jurisprudências atualizadas e modelos de peças processuais em um único lugar.
            Para estudantes e profissionais que levam o Direito a sério.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/cadastro">
              <a className="flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-base transition-all glow-teal-btn"
                style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}>
                Comece gratuitamente
                <ArrowRight size={18} />
              </a>
            </Link>
            <Link href="/entrar">
              <a className="flex items-center gap-2 px-6 py-3.5 rounded-xl font-medium text-base border border-border hover:border-primary/30 hover:bg-primary/5 transition-all text-foreground">
                Ver demonstração
              </a>
            </Link>
          </div>
        </div>

        {/* Stats bar */}
        <div className="max-w-3xl mx-auto mt-20 grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center p-4 rounded-xl bg-card/50 border border-border">
              <div className="font-display text-2xl font-bold text-primary">{s.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="recursos" className="py-24 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold mb-4">Tudo que você precisa</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">Nada que você não vai usar.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="p-6 rounded-2xl bg-card border border-border card-hover">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-primary/10 text-primary mb-5">
                  {f.icon}
                </div>
                <h3 className="font-display font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 bg-card/30 border-y border-border">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold mb-4">Como funciona</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Crie sua conta", desc: "Cadastro gratuito em menos de 1 minuto. Sem cartão de crédito." },
              { step: "02", title: "Explore o conteúdo", desc: "Acesse resumos, jurisprudências e prévia dos modelos de peças." },
              { step: "03", title: "Assine ou compre", desc: "Assine para acesso total ou compre modelos avulsos." },
            ].map((s) => (
              <div key={s.step} className="flex gap-4">
                <div className="font-display text-4xl font-bold text-primary/20 flex-shrink-0 w-10">{s.step}</div>
                <div>
                  <h3 className="font-display font-bold text-lg mb-2">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="planos" className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold mb-4">Planos simples</h2>
            <p className="text-muted-foreground text-lg">Sem surpresas. Cancele quando quiser.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`p-8 rounded-2xl border ${
                  plan.highlight
                    ? "border-primary/40 bg-primary/5 relative overflow-hidden"
                    : "border-border bg-card"
                }`}
              >
                {plan.highlight && (
                  <div className="absolute top-4 right-4 px-2 py-1 rounded-full text-xs font-bold premium-shine text-background">
                    POPULAR
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="font-display font-bold text-xl mb-1">{plan.name}</h3>
                  <p className="text-muted-foreground text-sm">{plan.desc}</p>
                </div>
                <div className="flex items-baseline gap-1 mb-8">
                  <span className="font-display text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground text-sm">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm">
                      <CheckCircle size={16} className={plan.highlight ? "text-primary" : "text-muted-foreground"} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href={plan.href}>
                  <a
                    className={`block text-center py-3 rounded-xl font-semibold text-sm transition-all ${
                      plan.highlight
                        ? "bg-primary text-primary-foreground glow-teal-btn"
                        : "border border-border hover:border-primary/30 hover:bg-primary/5"
                    }`}
                  >
                    {plan.cta}
                  </a>
                </Link>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-muted-foreground mt-6">
            Também é possível comprar modelos avulsos por <span className="text-foreground">R$ 5 a R$ 30</span>.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 border-t border-border">
        <div className="max-w-3xl mx-auto text-center">
          <div className="hero-bg rounded-3xl p-12 border border-primary/20 relative overflow-hidden noise">
            <Crown size={40} className="text-[#F5A623] mx-auto mb-6" />
            <h2 className="font-display text-4xl font-bold mb-4">
              Pronto para dominar o Direito?
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              Junte-se a milhares de estudantes e profissionais que já usam o JurisPro.
            </p>
            <Link href="/cadastro">
              <a className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-base transition-all glow-teal-btn"
                style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}>
                Criar conta gratuita
                <ArrowRight size={18} />
              </a>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Scale size={18} className="text-primary" />
            <span className="font-display font-bold">JurisPro</span>
          </div>
          <p className="text-sm text-muted-foreground text-center">
            © 2025 JurisPro. Conteúdo de natureza informativa. Consulte sempre um advogado.
          </p>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">Termos</a>
            <a href="#" className="hover:text-foreground transition-colors">Privacidade</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
