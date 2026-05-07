import { Search } from "lucide-react";

interface SearchBrandInputProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBrandInput({
  value,
  onChange,
}: SearchBrandInputProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 min-w-0 w-full sm:min-w-[200px] shadow-sm transition-shadow duration-200 focus-within:shadow-md focus-within:border-primary/30">
        <Search className="w-4 h-4 text-gray-400 shrink-0" />
        <input
          type="text"
          placeholder="Search Brand"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="bg-transparent outline-none text-sm w-full text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
        />
      </div>
    </div>
  );
}
