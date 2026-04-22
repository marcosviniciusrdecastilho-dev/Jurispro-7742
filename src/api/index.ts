import { Hono } from "hono";
import { cors } from "hono/cors";
import { drizzle } from "drizzle-orm/d1";
import { eq, desc, like, or, and } from "drizzle-orm";
import * as schema from "./database/schema";
import { createAuth } from "./auth";
import { authMiddleware, authenticatedOnly } from "./middleware/authentication";
import { autumnHandler } from "autumn-js/hono";
import { nanoid } from "nanoid";

type Bindings = { DB: D1Database; BETTER_AUTH_SECRET: string };
type Variables = { user: any; session: any };

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>().basePath("api");

app.use(cors({ origin: "*", credentials: true }));

// ─── Auth Routes ──────────────────────────────────────────────────────────────
app.all("/auth/*", async (c) => {
  const auth = createAuth(`${new URL(c.req.url).protocol}//${new URL(c.req.url).host}`, c.env.DB);
  return auth.handler(c.req.raw);
});

// ─── Autumn (Payments) ────────────────────────────────────────────────────────
app.all("/autumn/*", autumnHandler({
  identify: async (c) => {
    const auth = createAuth(`${new URL(c.req.url).protocol}//${new URL(c.req.url).host}`, (c as any).env?.DB);
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session?.user) return null;
    return { customerId: session.user.id };
  },
}));

// ─── Ping ─────────────────────────────────────────────────────────────────────
app.get("/ping", (c) => c.json({ ok: true }));

// ─── Apply auth middleware ─────────────────────────────────────────────────────
app.use("*", authMiddleware);

// ─── User Profile ─────────────────────────────────────────────────────────────
app.get("/me", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const profile = await db
    .select()
    .from(schema.userProfiles)
    .where(eq(schema.userProfiles.userId, user.id))
    .get();
  return c.json({ user, profile: profile ?? null });
});

app.get("/me/role", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const profile = await db
    .select({ role: schema.userProfiles.role })
    .from(schema.userProfiles)
    .where(eq(schema.userProfiles.userId, user.id))
    .get();
  return c.json({ role: profile?.role ?? "visitor" });
});

// ─── Contents (Resumos) ───────────────────────────────────────────────────────
app.get("/contents", async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const area = c.req.query("area");
  const q = c.req.query("q");
  const limit = parseInt(c.req.query("limit") ?? "20");
  const offset = parseInt(c.req.query("offset") ?? "0");

  let items = await db.select().from(schema.contents).orderBy(desc(schema.contents.createdAt)).all();

  if (area) items = items.filter((i) => i.areaOfLaw === area);
  if (q) {
    const lq = q.toLowerCase();
    items = items.filter((i) => i.title.toLowerCase().includes(lq) || i.summary.toLowerCase().includes(lq));
  }

  const total = items.length;
  items = items.slice(offset, offset + limit);

  // Hide premium body for non-subscribers
  const user = c.get("user");
  let role = "visitor";
  if (user) {
    const profile = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, user.id)).get();
    role = profile?.role ?? "visitor";
  }

  const result = items.map((item) => ({
    ...item,
    body: item.isPremium && role === "visitor" ? null : item.body,
    locked: item.isPremium && role === "visitor",
  }));

  return c.json({ items: result, total });
});

app.get("/contents/:slug", async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const item = await db.select().from(schema.contents).where(eq(schema.contents.slug, c.req.param("slug"))).get();
  if (!item) return c.json({ error: "Não encontrado" }, 404);

  const user = c.get("user");
  let role = "visitor";
  if (user) {
    const profile = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, user.id)).get();
    role = profile?.role ?? "visitor";
  }

  // track access
  await db.insert(schema.accessLogs).values({ id: nanoid(), userId: user?.id ?? null, itemType: "content", itemId: item.id });
  await db.update(schema.contents).set({ viewCount: item.viewCount + 1 }).where(eq(schema.contents.id, item.id));

  return c.json({
    ...item,
    body: item.isPremium && role === "visitor" ? null : item.body,
    locked: item.isPremium && role === "visitor",
  });
});

app.post("/contents", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const profile = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, user.id)).get();
  if (!profile || profile.role !== "admin") return c.json({ error: "Sem permissão" }, 403);

  const body = await c.req.json();
  const id = nanoid();
  const slug = body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + id.slice(0, 6);

  await db.insert(schema.contents).values({
    id,
    title: body.title,
    slug,
    summary: body.summary,
    body: body.body,
    areaOfLaw: body.areaOfLaw,
    tags: body.tags ? JSON.stringify(body.tags) : null,
    isPremium: body.isPremium ?? false,
    authorId: user.id,
    publishedAt: body.publishedAt ? new Date(body.publishedAt) : new Date(),
  });

  return c.json({ success: true, id, slug });
});

app.put("/contents/:id", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const profile = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, user.id)).get();
  if (!profile || profile.role !== "admin") return c.json({ error: "Sem permissão" }, 403);

  const body = await c.req.json();
  await db.update(schema.contents).set({
    title: body.title,
    summary: body.summary,
    body: body.body,
    areaOfLaw: body.areaOfLaw,
    isPremium: body.isPremium,
    updatedAt: new Date(),
  }).where(eq(schema.contents.id, c.req.param("id")));

  return c.json({ success: true });
});

app.delete("/contents/:id", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const profile = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, user.id)).get();
  if (!profile || profile.role !== "admin") return c.json({ error: "Sem permissão" }, 403);
  await db.delete(schema.contents).where(eq(schema.contents.id, c.req.param("id")));
  return c.json({ success: true });
});

// ─── Jurisprudências ──────────────────────────────────────────────────────────
app.get("/jurisprudences", async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const court = c.req.query("court");
  const area = c.req.query("area");
  const q = c.req.query("q");
  const limit = parseInt(c.req.query("limit") ?? "20");
  const offset = parseInt(c.req.query("offset") ?? "0");

  let items = await db.select().from(schema.jurisprudences).orderBy(desc(schema.jurisprudences.createdAt)).all();

  if (court) items = items.filter((i) => i.court === court);
  if (area) items = items.filter((i) => i.areaOfLaw === area);
  if (q) {
    const lq = q.toLowerCase();
    items = items.filter((i) =>
      i.title.toLowerCase().includes(lq) ||
      i.ementa.toLowerCase().includes(lq) ||
      (i.rapporteur ?? "").toLowerCase().includes(lq)
    );
  }

  const total = items.length;
  return c.json({ items: items.slice(offset, offset + limit), total });
});

app.get("/jurisprudences/:id", async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const item = await db.select().from(schema.jurisprudences).where(eq(schema.jurisprudences.id, c.req.param("id"))).get();
  if (!item) return c.json({ error: "Não encontrado" }, 404);
  return c.json(item);
});

app.post("/jurisprudences", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const profile = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, user.id)).get();
  if (!profile || profile.role !== "admin") return c.json({ error: "Sem permissão" }, 403);

  const body = await c.req.json();
  const id = nanoid();
  await db.insert(schema.jurisprudences).values({
    id,
    court: body.court,
    processNumber: body.processNumber,
    rapporteur: body.rapporteur,
    title: body.title,
    ementa: body.ementa,
    body: body.body,
    areaOfLaw: body.areaOfLaw,
    tags: body.tags ? JSON.stringify(body.tags) : null,
    judgedAt: body.judgedAt ? new Date(body.judgedAt) : null,
    sourceUrl: body.sourceUrl,
  });
  return c.json({ success: true, id });
});

app.delete("/jurisprudences/:id", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const profile = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, user.id)).get();
  if (!profile || profile.role !== "admin") return c.json({ error: "Sem permissão" }, 403);
  await db.delete(schema.jurisprudences).where(eq(schema.jurisprudences.id, c.req.param("id")));
  return c.json({ success: true });
});

// ─── Legal Documents (Modelos) ────────────────────────────────────────────────
app.get("/documents", async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const area = c.req.query("area");
  const type = c.req.query("type");
  const q = c.req.query("q");

  let items = await db.select().from(schema.legalDocuments).orderBy(desc(schema.legalDocuments.createdAt)).all();

  if (area) items = items.filter((i) => i.areaOfLaw === area);
  if (type) items = items.filter((i) => i.documentType === type);
  if (q) {
    const lq = q.toLowerCase();
    items = items.filter((i) => i.title.toLowerCase().includes(lq) || i.description.toLowerCase().includes(lq));
  }

  return c.json({ items });
});

app.get("/documents/:id", async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const item = await db.select().from(schema.legalDocuments).where(eq(schema.legalDocuments.id, c.req.param("id"))).get();
  if (!item) return c.json({ error: "Não encontrado" }, 404);
  return c.json(item);
});

app.post("/documents", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const profile = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, user.id)).get();
  if (!profile || profile.role !== "admin") return c.json({ error: "Sem permissão" }, 403);

  const body = await c.req.json();
  const id = nanoid();
  const slug = body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + id.slice(0, 6);

  await db.insert(schema.legalDocuments).values({
    id,
    title: body.title,
    slug,
    description: body.description,
    preview: body.preview,
    areaOfLaw: body.areaOfLaw,
    documentType: body.documentType,
    fileKey: body.fileKey,
    fileName: body.fileName,
    priceInCents: body.priceInCents ?? 0,
    isPremium: body.isPremium ?? false,
    authorId: user.id,
  });

  return c.json({ success: true, id, slug });
});

app.put("/documents/:id", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const profile = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, user.id)).get();
  if (!profile || profile.role !== "admin") return c.json({ error: "Sem permissão" }, 403);

  const body = await c.req.json();
  await db.update(schema.legalDocuments).set({
    title: body.title,
    description: body.description,
    preview: body.preview,
    areaOfLaw: body.areaOfLaw,
    documentType: body.documentType,
    priceInCents: body.priceInCents,
    isPremium: body.isPremium,
    updatedAt: new Date(),
  }).where(eq(schema.legalDocuments.id, c.req.param("id")));

  return c.json({ success: true });
});

app.delete("/documents/:id", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const profile = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, user.id)).get();
  if (!profile || profile.role !== "admin") return c.json({ error: "Sem permissão" }, 403);
  await db.delete(schema.legalDocuments).where(eq(schema.legalDocuments.id, c.req.param("id")));
  return c.json({ success: true });
});

// ─── Purchases ────────────────────────────────────────────────────────────────
app.get("/purchases", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const items = await db.select().from(schema.purchases).where(eq(schema.purchases.userId, user.id)).orderBy(desc(schema.purchases.createdAt)).all();
  return c.json({ items });
});

app.post("/purchases", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const body = await c.req.json();

  const doc = await db.select().from(schema.legalDocuments).where(eq(schema.legalDocuments.id, body.documentId)).get();
  if (!doc) return c.json({ error: "Documento não encontrado" }, 404);

  // Check if already purchased
  const existing = await db.select().from(schema.purchases)
    .where(and(eq(schema.purchases.userId, user.id), eq(schema.purchases.documentId, body.documentId)))
    .get();
  if (existing) return c.json({ error: "Já adquirido" }, 409);

  const id = nanoid();
  await db.insert(schema.purchases).values({
    id,
    userId: user.id,
    documentId: body.documentId,
    amountInCents: doc.priceInCents,
    status: "completed",
  });

  return c.json({ success: true, id });
});

// ─── Favorites ────────────────────────────────────────────────────────────────
app.get("/favorites", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const items = await db.select().from(schema.favorites).where(eq(schema.favorites.userId, user.id)).orderBy(desc(schema.favorites.createdAt)).all();
  return c.json({ items });
});

app.post("/favorites", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const body = await c.req.json();

  const existing = await db.select().from(schema.favorites)
    .where(and(eq(schema.favorites.userId, user.id), eq(schema.favorites.itemId, body.itemId)))
    .get();

  if (existing) {
    await db.delete(schema.favorites).where(eq(schema.favorites.id, existing.id));
    return c.json({ favorited: false });
  }

  await db.insert(schema.favorites).values({
    id: nanoid(),
    userId: user.id,
    itemType: body.itemType,
    itemId: body.itemId,
  });
  return c.json({ favorited: true });
});

// ─── Admin Dashboard ──────────────────────────────────────────────────────────
app.get("/admin/stats", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const profile = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, user.id)).get();
  if (!profile || profile.role !== "admin") return c.json({ error: "Sem permissão" }, 403);

  const [users, contents, jurisprudences, documents, purchases] = await Promise.all([
    db.select().from(schema.userProfiles).all(),
    db.select().from(schema.contents).all(),
    db.select().from(schema.jurisprudences).all(),
    db.select().from(schema.legalDocuments).all(),
    db.select().from(schema.purchases).all(),
  ]);

  const revenue = purchases.filter((p) => p.status === "completed").reduce((sum, p) => sum + p.amountInCents, 0);
  const subscribers = users.filter((u) => u.role === "subscriber").length;

  return c.json({
    totalUsers: users.length,
    subscribers,
    totalContents: contents.length,
    totalJurisprudences: jurisprudences.length,
    totalDocuments: documents.length,
    totalPurchases: purchases.length,
    revenueInCents: revenue,
  });
});

app.get("/admin/users", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const profile = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, user.id)).get();
  if (!profile || profile.role !== "admin") return c.json({ error: "Sem permissão" }, 403);

  const profiles = await db.select().from(schema.userProfiles).all();
  const users = await db.select().from(schema.user).all();

  const combined = profiles.map((p) => {
    const u = users.find((u) => u.id === p.userId);
    return { ...p, email: u?.email, name: u?.name, image: u?.image };
  });

  return c.json({ users: combined });
});

app.put("/admin/users/:userId/role", authenticatedOnly, async (c) => {
  const adminUser = c.get("user");
  const db = drizzle(c.env.DB, { schema });
  const profile = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, adminUser.id)).get();
  if (!profile || profile.role !== "admin") return c.json({ error: "Sem permissão" }, 403);

  const body = await c.req.json();
  const targetId = c.req.param("userId");

  const target = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, targetId)).get();
  if (!target) return c.json({ error: "Usuário não encontrado" }, 404);

  await db.update(schema.userProfiles).set({ role: body.role, updatedAt: new Date() }).where(eq(schema.userProfiles.userId, targetId));
  return c.json({ success: true });
});

// ─── Search (global) ──────────────────────────────────────────────────────────
app.get("/search", async (c) => {
  const q = c.req.query("q");
  if (!q || q.length < 2) return c.json({ results: [] });

  const db = drizzle(c.env.DB, { schema });
  const lq = q.toLowerCase();

  const [cts, juris, docs] = await Promise.all([
    db.select({ id: schema.contents.id, title: schema.contents.title, type: schema.contents.areaOfLaw, slug: schema.contents.slug }).from(schema.contents).all(),
    db.select({ id: schema.jurisprudences.id, title: schema.jurisprudences.title, type: schema.jurisprudences.court }).from(schema.jurisprudences).all(),
    db.select({ id: schema.legalDocuments.id, title: schema.legalDocuments.title, type: schema.legalDocuments.documentType, slug: schema.legalDocuments.slug }).from(schema.legalDocuments).all(),
  ]);

  const results = [
    ...cts.filter((i) => i.title.toLowerCase().includes(lq)).slice(0, 5).map((i) => ({ ...i, category: "resumo" })),
    ...juris.filter((i) => i.title.toLowerCase().includes(lq)).slice(0, 5).map((i) => ({ ...i, category: "jurisprudencia" })),
    ...docs.filter((i) => i.title.toLowerCase().includes(lq)).slice(0, 5).map((i) => ({ ...i, category: "modelo" })),
  ];

  return c.json({ results });
});

// ─── Seed (dev only) ─────────────────────────────────────────────────────────
app.post("/seed", async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const adminId = "admin-" + nanoid(8);

  // Create admin user profile (auth user must be created via sign-up first)
  // This seeds sample content only
  const contentsData = [
    { id: nanoid(), title: "Princípios do Direito Penal Brasileiro", slug: "principios-direito-penal", summary: "Panorama completo dos princípios fundamentais do Direito Penal...", body: "# Princípios do Direito Penal\n\n## 1. Princípio da Legalidade\nNullum crimen sine lege — não há crime sem lei anterior que o defina.\n\n## 2. Princípio da Culpabilidade\nNinguém pode ser punido sem culpa...\n\n## 3. Princípio da Proporcionalidade\nA pena deve ser proporcional à gravidade do crime...", areaOfLaw: "penal", isPremium: false, authorId: "system", viewCount: 142, publishedAt: new Date() },
    { id: nanoid(), title: "Contratos no Código Civil: Parte Geral", slug: "contratos-codigo-civil", summary: "Estudo aprofundado da teoria geral dos contratos conforme o CC/2002...", body: "# Contratos — Teoria Geral\n\n## Conceito\nContrato é um negócio jurídico bilateral...\n\n## Elementos Essenciais\n- Capacidade das partes\n- Objeto lícito\n- Forma prescrita ou não defesa em lei", areaOfLaw: "civil", isPremium: false, authorId: "system", viewCount: 231, publishedAt: new Date() },
    { id: nanoid(), title: "Controle de Constitucionalidade no Brasil", slug: "controle-constitucionalidade", summary: "ADI, ADC, ADPF e o sistema misto de controle no ordenamento brasileiro...", body: "# Controle de Constitucionalidade\n\n## Sistema Misto Brasileiro\nO Brasil adota o sistema misto...\n\n## Controle Difuso\nQualquer juiz pode declarar inconstitucionalidade...\n\n## Controle Concentrado\nApenas o STF possui competência...", areaOfLaw: "constitucional", isPremium: true, authorId: "system", viewCount: 89, publishedAt: new Date() },
    { id: nanoid(), title: "Processo Administrativo Federal — Lei 9.784/99", slug: "processo-administrativo-federal", summary: "Análise da Lei do Processo Administrativo Federal e seus princípios...", body: "# Lei 9.784/99\n\n## Âmbito de Aplicação\nRegula o processo administrativo no âmbito da Administração Pública Federal...\n\n## Princípios\n- Legalidade\n- Finalidade\n- Motivação\n- Razoabilidade\n- Proporcionalidade", areaOfLaw: "administrativo", isPremium: true, authorId: "system", viewCount: 67, publishedAt: new Date() },
    { id: nanoid(), title: "Habeas Corpus: Cabimento e Procedimento", slug: "habeas-corpus-cabimento", summary: "Quando cabe HC, competência e procedimento processual penal...", body: "# Habeas Corpus\n\n## Previsão Constitucional\nArt. 5º, LXVIII — Conceder-se-á habeas corpus sempre que alguém sofrer ou se achar ameaçado de sofrer violência ou coação em sua liberdade de locomoção...", areaOfLaw: "penal", isPremium: false, authorId: "system", viewCount: 315, publishedAt: new Date() },
    { id: nanoid(), title: "Direitos Fundamentais — Geração e Classificação", slug: "direitos-fundamentais-geracao", summary: "Primeira, segunda e terceira geração de direitos fundamentais...", body: "# Gerações de Direitos Fundamentais\n\n## Primeira Geração\nDireitos civis e políticos — liberdades negativas...\n\n## Segunda Geração\nDireitos sociais, econômicos e culturais...\n\n## Terceira Geração\nDireitos de solidariedade e fraternidade...", areaOfLaw: "constitucional", isPremium: false, authorId: "system", viewCount: 198, publishedAt: new Date() },
  ];

  const jurisData = [
    { id: nanoid(), court: "STF", processNumber: "RE 635.659/SP", rapporteur: "Min. Gilmar Mendes", title: "Descriminalização do Porte de Drogas para Consumo Pessoal", ementa: "RECURSO EXTRAORDINÁRIO. REPERCUSSÃO GERAL. DIREITO PENAL. ART. 28 DA LEI 11.343/06. POSSE DE DROGA PARA CONSUMO PESSOAL. DESCRIMINALIZAÇÃO. INCONSTITUCIONALIDADE.", body: "O STF decidiu, por maioria, que o art. 28 da Lei de Drogas é inconstitucional...", areaOfLaw: "penal", judgedAt: new Date("2024-06-26"), sourceUrl: "https://portal.stf.jus.br" },
    { id: nanoid(), court: "STJ", processNumber: "REsp 1.789.306/SP", rapporteur: "Min. Nancy Andrighi", title: "Responsabilidade Civil de Plataformas Digitais por Conteúdo de Terceiros", ementa: "RESPONSABILIDADE CIVIL. PLATAFORMAS DIGITAIS. CONTEÚDO GERADO POR USUÁRIOS. NOTIFICAÇÃO ESPECÍFICA. PRAZO RAZOÁVEL PARA REMOÇÃO.", body: "A Segunda Seção do STJ firmou entendimento que plataformas digitais só respondem civilmente...", areaOfLaw: "civil", judgedAt: new Date("2024-03-15"), sourceUrl: "https://www.stj.jus.br" },
    { id: nanoid(), court: "STF", processNumber: "ADI 6.387/DF", rapporteur: "Min. Rosa Weber", title: "Compartilhamento de Dados Fiscais com Fins Eleitorais — Inconstitucionalidade", ementa: "AÇÃO DIRETA DE INCONSTITUCIONALIDADE. MEDIDA CAUTELAR. PROTEÇÃO DE DADOS PESSOAIS. COMPARTILHAMENTO DE DADOS FISCAIS.", body: "O STF suspendeu por liminar o compartilhamento de dados tributários para fins eleitorais...", areaOfLaw: "constitucional", judgedAt: new Date("2023-11-08"), sourceUrl: "https://portal.stf.jus.br" },
    { id: nanoid(), court: "STJ", processNumber: "MS 26.689/DF", rapporteur: "Min. Herman Benjamin", title: "Improbidade Administrativa — Elemento Subjetivo Doloso", ementa: "MANDADO DE SEGURANÇA. IMPROBIDADE ADMINISTRATIVA. ALTERAÇÕES DA LEI 14.230/2021. EXIGÊNCIA DE DOLO ESPECÍFICO.", body: "Com a nova redação dada pela Lei 14.230/2021, passou-se a exigir dolo específico para configuração de ato de improbidade...", areaOfLaw: "administrativo", judgedAt: new Date("2024-01-22"), sourceUrl: "https://www.stj.jus.br" },
  ];

  const docsData = [
    { id: nanoid(), title: "Petição Inicial — Indenização por Danos Morais", slug: "peticao-inicial-danos-morais", description: "Modelo completo de petição inicial para ação de indenização por danos morais, com fundamentos no CC/2002 e CPC/2015.", preview: "EXMO(A) SR(A) DOUTOR(A) JUIZ(A) DE DIREITO DA ___ VARA CÍVEL DA COMARCA DE ___\n\n[NOME DO AUTOR], [qualificação completa], vem respeitosamente à presença de Vossa Excelência, por meio de seu advogado...", areaOfLaw: "civil", documentType: "peticao_inicial", priceInCents: 1500, isPremium: true, authorId: "system", downloadCount: 47 },
    { id: nanoid(), title: "Habeas Corpus Liberatório — Prisão Ilegal", slug: "habeas-corpus-liberatorio", description: "Modelo de HC para prisão em flagrante ilegal ou prisão preventiva sem fundamentos legais.", preview: "EXMO(A) SR(A) DR(A). DESEMBARGADOR(A) PRESIDENTE DO EGRÉGIO TRIBUNAL DE JUSTIÇA DO ESTADO DE ___\n\n[NOME DO IMPETRANTE], advogado, OAB/___ n.º ___, vem impetrante...", areaOfLaw: "penal", documentType: "peticao_inicial", priceInCents: 2000, isPremium: true, authorId: "system", downloadCount: 89 },
    { id: nanoid(), title: "Recurso de Apelação Cível", slug: "recurso-apelacao-civel", description: "Modelo de recurso de apelação em ação cível, com argumentação jurídica sobre nulidades e reforma da sentença.", preview: "EXMO(A) SR(A). DOUTOR(A) JUIZ(A) DE DIREITO DA ___ VARA CÍVEL\n\n[NOME DA PARTE APELANTE], já qualificado nos autos do processo nº ___, vem tempestivamente interpor...", areaOfLaw: "civil", documentType: "recurso", priceInCents: 2500, isPremium: true, authorId: "system", downloadCount: 33 },
    { id: nanoid(), title: "Mandado de Segurança Individual", slug: "mandado-seguranca-individual", description: "Modelo completo de mandado de segurança individual para impugnar ato de autoridade pública.", preview: "EXMO(A) SR(A) DR(A). DESEMBARGADOR(A) DO EGRÉGIO TRIBUNAL DE JUSTIÇA\n\n[NOME DO IMPETRANTE], [qualificação], vem, com fundamento no art. 5º, LXIX, CF/88 e na Lei 12.016/2009...", areaOfLaw: "administrativo", documentType: "peticao_inicial", priceInCents: 1800, isPremium: true, authorId: "system", downloadCount: 61 },
    { id: nanoid(), title: "Contestação em Ação de Cobrança", slug: "contestacao-acao-cobranca", description: "Modelo de contestação em ação de cobrança, incluindo preliminares processuais e defesa de mérito.", preview: "EXMO(A) SR(A). DOUTOR(A) JUIZ(A) DE DIREITO DA ___ VARA CÍVEL\n\n[NOME DO RÉU], já qualificado nos autos, por seu advogado, vem apresentar CONTESTAÇÃO nos autos da ação...", areaOfLaw: "civil", documentType: "contestacao", priceInCents: 1200, isPremium: false, authorId: "system", downloadCount: 156 },
    { id: nanoid(), title: "Reclamação Trabalhista — Verbas Rescisórias", slug: "reclamacao-trabalhista-verbas", description: "Modelo de reclamação trabalhista para cobrança de verbas rescisórias não pagas.", preview: "MM. JUIZ(A) DO TRABALHO DA ___ VARA DO TRABALHO DE ___\n\n[NOME DO RECLAMANTE], [qualificação], vem propor RECLAMAÇÃO TRABALHISTA em face de...", areaOfLaw: "trabalho", documentType: "peticao_inicial", priceInCents: 1000, isPremium: false, authorId: "system", downloadCount: 204 },
  ];

  try {
    for (const c of contentsData) {
      await db.insert(schema.contents).values(c).onConflictDoNothing();
    }
    for (const j of jurisData) {
      await db.insert(schema.jurisprudences).values(j).onConflictDoNothing();
    }
    for (const d of docsData) {
      await db.insert(schema.legalDocuments).values(d).onConflictDoNothing();
    }
    return c.json({ success: true, message: "Dados de exemplo inseridos com sucesso!" });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

// ─── Promote user to admin (dev) ──────────────────────────────────────────────
app.post("/admin/promote", async (c) => {
  const db = drizzle(c.env.DB, { schema });
  const body = await c.req.json();

  const existing = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, body.userId)).get();
  if (existing) {
    await db.update(schema.userProfiles).set({ role: "admin", updatedAt: new Date() }).where(eq(schema.userProfiles.userId, body.userId));
  } else {
    await db.insert(schema.userProfiles).values({
      id: nanoid(),
      userId: body.userId,
      role: "admin",
    });
  }
  return c.json({ success: true, message: "Usuário promovido a admin!" });
});

// ─── Auto-create profile on login ─────────────────────────────────────────────
app.post("/profile/ensure", authenticatedOnly, async (c) => {
  const user = c.get("user");
  const db = drizzle(c.env.DB, { schema });

  const existing = await db.select().from(schema.userProfiles).where(eq(schema.userProfiles.userId, user.id)).get();
  if (!existing) {
    await db.insert(schema.userProfiles).values({
      id: nanoid(),
      userId: user.id,
      role: "visitor",
    });
    return c.json({ created: true });
  }
  return c.json({ created: false, role: existing.role });
});

export default app;
