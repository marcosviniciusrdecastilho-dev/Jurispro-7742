interface AreaBadgeProps {
  area: string;
  size?: "sm" | "md";
}

const AREA_LABELS: Record<string, string> = {
  penal: "Penal",
  civil: "Civil",
  constitucional: "Constitucional",
  administrativo: "Administrativo",
  trabalho: "Trabalhista",
  tributario: "Tributário",
};

export function AreaBadge({ area, size = "md" }: AreaBadgeProps) {
  const label = AREA_LABELS[area] ?? area;
  const sz = size === "sm" ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-0.5";
  return (
    <span className={`inline-flex items-center rounded-full font-medium area-${area} ${sz}`}>
      {label}
    </span>
  );
}
