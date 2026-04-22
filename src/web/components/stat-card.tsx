interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  change?: string;
  positive?: boolean;
  accent?: "teal" | "amber" | "purple" | "red";
}

const ACCENT_STYLES: Record<string, string> = {
  teal: "text-primary",
  amber: "text-[#F5A623]",
  purple: "text-[#A78BFA]",
  red: "text-[#F87171]",
};

const ACCENT_BG: Record<string, string> = {
  teal: "bg-primary/10",
  amber: "bg-[#F5A623]/10",
  purple: "bg-[#A78BFA]/10",
  red: "bg-[#F87171]/10",
};

export function StatCard({ label, value, icon, change, positive, accent = "teal" }: StatCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 card-hover">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</p>
          <p className={`text-2xl font-bold mt-1 font-display ${ACCENT_STYLES[accent]}`}>{value}</p>
          {change && (
            <p className={`text-xs mt-1 ${positive ? "text-primary" : "text-destructive"}`}>
              {change}
            </p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${ACCENT_BG[accent]} ${ACCENT_STYLES[accent]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
