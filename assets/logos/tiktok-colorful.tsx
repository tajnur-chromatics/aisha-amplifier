import * as React from "react";
import { cn } from "@/lib/utils";

const TiktokColorfulIcon = ({
  className,
  ...props
}: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 38 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-neutral-900 dark:text-neutral-100", className)}
    {...props}
  >
    <g filter="url(#a)">
      <rect
        x={1}
        width={36}
        height={36}
        rx={18}
        fill="#fff"
        fillOpacity={0.55}
        shapeRendering="crispEdges"
      />
      <g clipPath="url(#b)">
        <path
          d="M22.405 15.761a6.27 6.27 0 0 0 3.657 1.17v-2.622q-.389 0-.768-.08v2.063a6.27 6.27 0 0 1-3.657-1.169v5.352a4.848 4.848 0 0 1-7.55 4.027 4.849 4.849 0 0 0 8.317-3.389zm.947-2.645a3.65 3.65 0 0 1-.947-2.14v-.337h-.728a3.67 3.67 0 0 0 1.675 2.477m-7.57 9.332a2.218 2.218 0 0 1 2.439-3.456V16.31a5 5 0 0 0-.768-.044v2.087a2.218 2.218 0 0 0-1.671 4.094"
          fill="#ff004f"
        />
        <path
          d="M21.637 15.123a6.27 6.27 0 0 0 3.656 1.17v-2.065a3.67 3.67 0 0 1-1.941-1.112 3.67 3.67 0 0 1-1.675-2.477h-1.912v10.474a2.218 2.218 0 0 1-3.984 1.335 2.217 2.217 0 0 1 1.672-4.094v-2.087a4.848 4.848 0 0 0-3.366 8.235 4.849 4.849 0 0 0 7.55-4.027z"
          fill="#252528"
        />
        <path
          d="M25.293 14.228v-.558a3.66 3.66 0 0 1-1.94-.554 3.67 3.67 0 0 0 1.94 1.112m-3.616-3.59q-.025-.15-.04-.3V10h-2.64v10.474a2.218 2.218 0 0 1-3.216 1.973 2.218 2.218 0 0 0 3.984-1.335V10.639zm-4.224 5.629v-.595a4.848 4.848 0 0 0-3.365 8.83 4.848 4.848 0 0 1 3.365-8.235"
          fill="#00f2ea"
        />
      </g>
    </g>
    <defs>
      <clipPath id="b">
        <path fill="#fff" d="M11.938 10h14.124v16H11.938z" />
      </clipPath>
      <filter
        id="a"
        x={0}
        y={-0.5}
        width={38}
        height={38}
        filterUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feFlood floodOpacity={0} result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset dy={0.5} />
        <feGaussianBlur stdDeviation={0.5} />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.1 0" />
        <feBlend
          in2="BackgroundImageFix"
          result="effect1_dropShadow_3685_1346"
        />
        <feBlend
          in="BackgroundImageFix"
          in2="effect1_dropShadow_3685_1346"
          result="BackgroundImageFix"
        />
        <feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
      </filter>
    </defs>
  </svg>
);

export default TiktokColorfulIcon;
