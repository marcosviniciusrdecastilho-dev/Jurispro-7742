import { AppLayout } from "@/components/layout/app-layout";
import { CheckCircle, Crown, Zap } from "lucide-react";
import { useCustomer, useListPlans } from "autumn-js/react";
import { useSession } from "@/lib/auth";

export default function Plans() {
  const { data: session } = useSession();
  const { data: customer, attach } = useCustomer();
  const { data: plans } = useListPlans();
  const activePlan = customer?.subscriptions?.[0]?.planId ?? "free";

  const handleUpgrade = async (planId: string) => {
    if (!session) { window.location.href = "/entrar"; return; }
    await attach({ planId, successUrl: window.location.origin + "/dashboard" });
  };

  const freePlan = {
    name: "Gratuito",
    price: "R$ 0",
    period: "/mês",
    desc: "Para explorar a plataforma",
    features: ["Resumos básicos", "Jurisprudências públicas", "Prévia de modelos", "Busca global"],
    id: "free",
    highlight: false,
  };

  const proPlan = {
    name: "Assinante",
    price: "R$ 29",
    period: "/mês",
    desc: "Acesso ilimitado a tudo",
    features: [
      "Todos os resumos + premium",
      "Download PDF de resumos",
      "Todos os modelos de peças",
      "Jurisprudências completas",
      "Favoritos ilimitados",
      "Novos conteúdos semanais",
      "Suporte prioritário",
    ],
    id: "pro",
    highlight: true,
  };

  const displayPlans = [freePlan, proPlan];

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="font-display text-3xl font-bold mb-2">Planos JurisPro</h2>
          <p className="text-muted-foreground">Escolha o plano ideal para sua jornada jurídica.</p>
          {activePlan !== "free" && (
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm">
              <Zap size={14} /> Plano ativo: {activePlan}
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {displayPlans.map((plan) => {
            const isActive = activePlan === plan.id || (plan.id === "free" && activePlan === "free");
            return (
              <div
                key={plan.id}
                className={`p-8 rounded-2xl border ${
                  plan.highlight
                    ? "border-primary/40 bg-primary/5"
                    : "border-border bg-card"
                } relative`}
              >
                {plan.highlight && (
                  <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full text-xs font-bold premium-shine text-background">
                    POPULAR
                  </div>
                )}
                <h3 className="font-display font-bold text-xl mb-1">{plan.name}</h3>
                <p className="text-muted-foreground text-sm mb-4">{plan.desc}</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="font-display text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground text-sm">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm">
                      <CheckCircle size={15} className={plan.highlight ? "text-primary" : "text-muted-foreground"} />
                      {f}
                    </li>
                  ))}
                </ul>
                {isActive ? (
                  <div className="block text-center py-3 rounded-xl text-sm font-medium border border-primary/30 text-primary">
                    Plano atual ✓
                  </div>
                ) : plan.id === "free" ? (
                  <div className="block text-center py-3 rounded-xl text-sm text-muted-foreground border border-border">
                    Plano gratuito
                  </div>
                ) : (
                  <button
                    onClick={() => handleUpgrade(plan.id)}
                    className="block w-full text-center py-3 rounded-xl font-semibold text-sm transition-all glow-teal-btn bg-primary text-primary-foreground"
                  >
                    Assinar por R$ 29/mês
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Individual purchase note */}
        <div className="p-5 rounded-xl border border-[#F5A623]/20 bg-[#F5A623]/5 text-center">
          <Crown size={24} className="text-[#F5A623] mx-auto mb-2" />
          <h4 className="font-semibold text-sm mb-1">Prefere pagar avulso?</h4>
          <p className="text-xs text-muted-foreground mb-3">
            Compre modelos individuais de <strong className="text-foreground">R$ 5 a R$ 30</strong> na seção de Modelos de Peças.
          </p>
          <a href="/modelos" className="text-xs text-[#F5A623] hover:underline">Ver modelos disponíveis →</a>
        </div>
      </div>
    </AppLayout>
  );
}
