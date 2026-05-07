import * as React from "react";
import { cn } from "@/lib/utils";

const DashboardIcon = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("stroke-neutral-800 dark:stroke-neutral-200", className)}
    {...props}
  >
    <path
      d="M5.41667 0.75H0.75V5.41667H5.41667V0.75Z"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.75 0.75H8.08337V5.41667H12.75V0.75Z"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.75 8.08301H8.08337V12.7497H12.75V8.08301Z"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.41667 8.08301H0.75V12.7497H5.41667V8.08301Z"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default DashboardIcon;
