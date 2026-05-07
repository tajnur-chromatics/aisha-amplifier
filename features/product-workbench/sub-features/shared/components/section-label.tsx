interface SectionLabelProps {
  title: string;
  hint: string;
}

export function SectionLabel({ title, hint }: SectionLabelProps) {
  return (
    <div>
      <p className="text-xs font-bold tracking-wide text-foreground/80">{title}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>
    </div>
  );
}
