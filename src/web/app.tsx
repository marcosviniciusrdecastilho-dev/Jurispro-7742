import { Route, Switch, useLocation } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { useSession } from "./lib/auth";
import { useEffect } from "react";
import { ensureProfile } from "./lib/api";

// Pages
import Landing from "./pages/landing";
import SignIn from "./pages/sign-in";
import SignUp from "./pages/sign-up";
import Dashboard from "./pages/dashboard";
import Contents from "./pages/contents";
import ContentDetail from "./pages/content-detail";
import Jurisprudence from "./pages/jurisprudence";
import Documents from "./pages/documents";
import Favorites from "./pages/favorites";
import Downloads from "./pages/downloads";
import Plans from "./pages/plans";

// Admin pages
import AdminDashboard from "./pages/admin/index";
import AdminContents from "./pages/admin/contents";
import AdminJurisprudences from "./pages/admin/jurisprudences";
import AdminDocuments from "./pages/admin/documents";
import AdminUsers from "./pages/admin/users";

function AuthGuard() {
  const { data: session } = useSession();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (session?.user) {
      ensureProfile().catch(() => {});
    }
  }, [session]);

  return null;
}

function App() {
  return (
    <Provider>
      <AuthGuard />
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/entrar" component={SignIn} />
        <Route path="/cadastro" component={SignUp} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/resumos" component={Contents} />
        <Route path="/resumos/:slug" component={ContentDetail} />
        <Route path="/jurisprudencia" component={Jurisprudence} />
        <Route path="/jurisprudencia/:id" component={Jurisprudence} />
        <Route path="/modelos" component={Documents} />
        <Route path="/modelos/:slug" component={Documents} />
        <Route path="/favoritos" component={Favorites} />
        <Route path="/downloads" component={Downloads} />
        <Route path="/planos" component={Plans} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/conteudos" component={AdminContents} />
        <Route path="/admin/jurisprudencias" component={AdminJurisprudences} />
        <Route path="/admin/documentos" component={AdminDocuments} />
        <Route path="/admin/usuarios" component={AdminUsers} />
        <Route>
          {() => (
            <div className="min-h-screen hero-bg flex items-center justify-center text-center px-4">
              <div>
                <div className="font-display text-8xl font-bold text-primary/20 mb-4">404</div>
                <h1 className="font-display text-2xl font-bold mb-2">Página não encontrada</h1>
                <a href="/" className="text-primary hover:underline text-sm">Voltar ao início</a>
              </div>
            </div>
          )}
        </Route>
      </Switch>
      {import.meta.env.DEV && <AgentFeedback />}
      <RunableBadge />
    </Provider>
  );
}

export default App;
