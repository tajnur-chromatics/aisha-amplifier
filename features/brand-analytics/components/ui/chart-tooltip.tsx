/**
 * Shared Recharts tooltip styling for the analytics feature.
 * Use `TOOLTIP_CONTENT_STYLE` for Recharts `contentStyle` prop,
 * or `<ChartTooltip />` as a custom `content` renderer for richer formatting.
 */

interface TooltipEntry {
  name: string;
  value: number;
  color?: string;
  payload?: { fill?: string };
}

export const TOOLTIP_CONTENT_STYLE = {
  fontSize: 11,
  borderRadius: 8,
  border: "1px solid var(--border)",
  background: "var(--popover)",
  color: "var(--popover-foreground)",
  padding: "4px 10px",
} as const;

export function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2.5 shadow-md">
      {label && <p className="text-xs font-semibold mb-1.5">{label}</p>}
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2 text-xs">
          <span
            className="h-2 w-2 rounded-full shrink-0"
            style={{ backgroundColor: entry.color || entry.payload?.fill }}
          />
          <span className="text-muted-foreground">{entry.name}</span>
          <span className="font-semibold tabular-nums ml-auto">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}
