import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/cn";

type AlertProps = {
  tone?: "error" | "info" | "success";
  children: React.ReactNode;
};

const styles = {
  error: "border-red-500/35 bg-red-500/10 text-red-100",
  info: "border-brand-accent/[0.35] bg-brand-accent/10 text-[#ded8ff]",
  success: "border-emerald-400/30 bg-emerald-400/10 text-emerald-50"
};

const icons = {
  error: AlertCircle,
  info: Info,
  success: CheckCircle2
};

export function Alert({ tone = "info", children }: AlertProps) {
  const Icon = icons[tone];

  return (
    <div
      className={cn(
        "flex gap-3 rounded-[16px] border p-3 text-sm leading-6",
        styles[tone]
      )}
      role={tone === "error" ? "alert" : "status"}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
