import { cn } from "@/lib/utils";

/**
 * Soft, slowly-drifting aurora gradient background blobs. Pure CSS (no JS),
 * pointer-events-none, sits behind section content for ambient depth.
 */
export function Aurora({
  className,
  tone = "warm",
}: {
  className?: string;
  tone?: "warm" | "cool";
}) {
  const a =
    tone === "warm"
      ? ["bg-sun-500/20", "bg-ember/15", "bg-sun-300/15"]
      : ["bg-storm-500/25", "bg-storm-400/15", "bg-storm-600/20"];
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <div
        className={cn(
          "absolute -left-1/4 top-0 h-[40rem] w-[40rem] rounded-full blur-[120px] motion-safe:animate-aurora",
          a[0]
        )}
      />
      <div
        className={cn(
          "absolute right-0 top-1/4 h-[34rem] w-[34rem] rounded-full blur-[120px] motion-safe:animate-aurora-slow",
          a[1]
        )}
        style={{ animationDelay: "-6s" }}
      />
      <div
        className={cn(
          "absolute bottom-0 left-1/3 h-[30rem] w-[30rem] rounded-full blur-[120px] motion-safe:animate-aurora",
          a[2]
        )}
        style={{ animationDelay: "-12s" }}
      />
    </div>
  );
}
