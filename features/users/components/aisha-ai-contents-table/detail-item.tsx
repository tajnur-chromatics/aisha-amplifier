export const DetailItem = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">{label}</p>
    <p className="text-xs font-medium truncate" title={value}>
      {value}
    </p>
  </div>
);
