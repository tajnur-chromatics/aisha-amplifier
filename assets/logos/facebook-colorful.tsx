import * as React from "react";
import { cn } from "@/lib/utils";

const FacebookColorfulIcon = ({
  className,
  ...props
}: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 37 36"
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
          d="M27 18a8 8 0 1 0-9.25 7.903v-5.59h-2.031V18h2.031v-1.762c0-2.005 1.194-3.113 3.022-3.113.875 0 1.79.156 1.79.156v1.969h-1.008c-.994 0-1.304.617-1.304 1.25V18h2.219l-.355 2.313H20.25v5.59A8 8 0 0 0 27 18"
          fill="#1877f2"
        />
        <path
          d="M22.114 20.313 22.47 18h-2.22v-1.5c0-.633.31-1.25 1.304-1.25h1.009v-1.969s-.916-.156-1.791-.156c-1.828 0-3.022 1.108-3.022 3.113V18h-2.031v2.313h2.031v5.59a8 8 0 0 0 2.5 0v-5.59z"
          fill="#fff"
        />
      </g>
    </g>
    <defs>
      <clipPath id="b">
        <path fill="#fff" d="M11 10h16v16H11z" />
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
          result="effect1_dropShadow_3685_1357"
        />
        <feBlend
          in="BackgroundImageFix"
          in2="effect1_dropShadow_3685_1357"
          result="BackgroundImageFix"
        />
        <feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
      </filter>
    </defs>
  </svg>
);

export default FacebookColorfulIcon;
