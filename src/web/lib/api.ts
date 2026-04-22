const BASE = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options?.headers ?? {}) },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as any).error ?? res.statusText);
  }
  return res.json();
}

// Contents
export const getContents = (params?: Record<string, string>) => {
  const qs = params ? "?" + new URLSearchParams(params).toString() : "";
  return request<{ items: any[]; total: number }>(`/contents${qs}`);
};
export const getContent = (slug: string) => request<any>(`/contents/${slug}`);
export const createContent = (data: any) => request<any>("/contents", { method: "POST", body: JSON.stringify(data) });
export const updateContent = (id: string, data: any) => request<any>(`/contents/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteContent = (id: string) => request<any>(`/contents/${id}`, { method: "DELETE" });

// Jurisprudences
export const getJurisprudences = (params?: Record<string, string>) => {
  const qs = params ? "?" + new URLSearchParams(params).toString() : "";
  return request<{ items: any[]; total: number }>(`/jurisprudences${qs}`);
};
export const getJurisprudence = (id: string) => request<any>(`/jurisprudences/${id}`);
export const createJurisprudence = (data: any) => request<any>("/jurisprudences", { method: "POST", body: JSON.stringify(data) });
export const deleteJurisprudence = (id: string) => request<any>(`/jurisprudences/${id}`, { method: "DELETE" });

// Documents
export const getDocuments = (params?: Record<string, string>) => {
  const qs = params ? "?" + new URLSearchParams(params).toString() : "";
  return request<{ items: any[] }>(`/documents${qs}`);
};
export const getDocument = (id: string) => request<any>(`/documents/${id}`);
export const createDocument = (data: any) => request<any>("/documents", { method: "POST", body: JSON.stringify(data) });
export const updateDocument = (id: string, data: any) => request<any>(`/documents/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteDocument = (id: string) => request<any>(`/documents/${id}`, { method: "DELETE" });

// Purchases
export const getPurchases = () => request<{ items: any[] }>("/purchases");
export const createPurchase = (documentId: string) => request<any>("/purchases", { method: "POST", body: JSON.stringify({ documentId }) });

// Favorites
export const getFavorites = () => request<{ items: any[] }>("/favorites");
export const toggleFavorite = (itemType: string, itemId: string) =>
  request<{ favorited: boolean }>("/favorites", { method: "POST", body: JSON.stringify({ itemType, itemId }) });

// Search
export const globalSearch = (q: string) => request<{ results: any[] }>(`/search?q=${encodeURIComponent(q)}`);

// Me
export const getMe = () => request<{ user: any; profile: any }>("/me");
export const getMyRole = () => request<{ role: string }>("/me/role");
export const ensureProfile = () => request<any>("/profile/ensure", { method: "POST" });

// Admin
export const getAdminStats = () => request<any>("/admin/stats");
export const getAdminUsers = () => request<{ users: any[] }>("/admin/users");
export const updateUserRole = (userId: string, role: string) =>
  request<any>(`/admin/users/${userId}/role`, { method: "PUT", body: JSON.stringify({ role }) });

// Seed
export const seedData = () => request<any>("/seed", { method: "POST" });

// Promote
export const promoteAdmin = (userId: string) => request<any>("/admin/promote", { method: "POST", body: JSON.stringify({ userId }) });
