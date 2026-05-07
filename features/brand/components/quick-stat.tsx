interface QuickStatProps {
  value: string | number;
  label: string;
}

export default function QuickStat({ value, label }: QuickStatProps) {
  return (
    <div className="bg-black/3 dark:bg-white/5 p-2 rounded-lg">
      <p className="text-xl font-semibold text-gray-900 dark:text-white">
        {value}
      </p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
    </div>
  );
}
