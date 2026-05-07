import * as React from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface InputWithPrefixProps extends React.ComponentProps<"input"> {
  prefix: string;
}

function stripProtocol(value: string): string {
  return value.replace(/^https?:\/\//, "");
}

function InputWithPrefix({ prefix, className, onChange, ...props }: InputWithPrefixProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = stripProtocol(e.target.value);
    onChange?.(e);
  };

  const displayValue = typeof props.value === "string" ? stripProtocol(props.value) : props.value;

  return (
    <div className="relative">
      <Input className={cn("peer pl-14", className)} {...props} value={displayValue} onChange={handleChange} />
      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm text-muted-foreground peer-disabled:opacity-50">
        {prefix}
      </span>
    </div>
  );
}

export { InputWithPrefix };
