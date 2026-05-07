interface SectionHeaderProps {
  label: string;
  durationMs?: number;
}

// function formatDuration(ms: number): string {
//   if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
//   return `${ms}ms`;
// }

export function SectionHeader({ label }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <h3 className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">{label}</h3>
      {/* {durationMs !== undefined && (
        <span className="text-[10px] text-muted-foreground tabular-nums">{formatDuration(durationMs)}</span>
      )} */}
    </div>
  );
}
