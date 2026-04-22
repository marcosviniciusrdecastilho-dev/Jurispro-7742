import { feature, plan, item } from "atmn";

export const premiumAccess = feature({
  id: "premium_access",
  name: "Acesso Premium",
  type: "boolean",
});

export const documentDownloads = feature({
  id: "document_downloads",
  name: "Download de Documentos",
  type: "metered",
  consumable: false,
});

export const free = plan({
  id: "free",
  name: "Gratuito",
  autoEnable: true,
  items: [
    item({
      featureId: documentDownloads.id,
      included: 0,
      reset: { interval: "month" },
    }),
  ],
});

export const pro = plan({
  id: "pro",
  name: "Assinante",
  price: { amount: 2900, interval: "month" },
  items: [
    item({
      featureId: premiumAccess.id,
      included: 1,
    }),
    item({
      featureId: documentDownloads.id,
      included: 1000,
      reset: { interval: "month" },
    }),
  ],
});

export default {
  features: [premiumAccess, documentDownloads],
  plans: [free, pro],
};
