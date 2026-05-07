import * as React from "react";
import { cn } from "@/lib/utils";

const InstagramColorfulIcon = ({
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
          d="M23.25 10h-8.5A3.75 3.75 0 0 0 11 13.75v8.5A3.75 3.75 0 0 0 14.75 26h8.5A3.75 3.75 0 0 0 27 22.25v-8.5A3.75 3.75 0 0 0 23.25 10"
          fill="url(#c)"
        />
        <path
          d="M23.25 10h-8.5A3.75 3.75 0 0 0 11 13.75v8.5A3.75 3.75 0 0 0 14.75 26h8.5A3.75 3.75 0 0 0 27 22.25v-8.5A3.75 3.75 0 0 0 23.25 10"
          fill="url(#d)"
        />
        <path
          d="M19 11.75c-1.697 0-1.91.007-2.576.038-.666.03-1.12.136-1.517.29a3.1 3.1 0 0 0-1.108.72 3.1 3.1 0 0 0-.721 1.108c-.155.397-.26.852-.29 1.517-.03.667-.038.88-.038 2.577s.008 1.91.038 2.576.136 1.12.29 1.517c.16.412.373.76.72 1.108a3.1 3.1 0 0 0 1.108.721c.397.155.852.26 1.517.29.667.03.88.038 2.577.038s1.91-.007 2.576-.038c.666-.03 1.12-.135 1.518-.29a3.1 3.1 0 0 0 1.107-.721c.347-.348.56-.696.72-1.107.155-.398.26-.852.291-1.517.03-.667.038-.88.038-2.577s-.008-1.91-.038-2.577c-.031-.665-.136-1.12-.29-1.517A3.1 3.1 0 0 0 24.2 12.8a3.05 3.05 0 0 0-1.107-.72c-.399-.155-.853-.26-1.518-.291-.667-.03-.88-.038-2.577-.038zm-.56 1.126H19c1.67 0 1.867.006 2.526.036.61.028.94.13 1.16.215.292.114.5.25.719.468s.354.427.467.719c.086.22.188.55.216 1.16.03.659.036.857.036 2.525s-.006 1.866-.036 2.524c-.028.61-.13.94-.216 1.16-.113.292-.248.5-.467.719a1.9 1.9 0 0 1-.718.467c-.22.086-.552.188-1.16.215-.66.03-.858.037-2.526.037-1.67 0-1.867-.007-2.526-.037-.61-.028-.94-.13-1.16-.215a1.9 1.9 0 0 1-.72-.468 1.9 1.9 0 0 1-.467-.718c-.086-.22-.187-.55-.215-1.16-.03-.659-.036-.857-.036-2.526s.006-1.866.036-2.525c.028-.61.13-.94.215-1.16.113-.292.249-.5.468-.719a1.94 1.94 0 0 1 .719-.468c.22-.085.55-.187 1.16-.215.577-.026.8-.034 1.965-.035zm3.897 1.038a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5M19 14.79a3.21 3.21 0 1 0 0 6.42 3.21 3.21 0 0 0 0-6.42m0 1.127a2.083 2.083 0 1 1 0 4.166 2.083 2.083 0 0 1 0-4.166"
          fill="#fff"
        />
      </g>
    </g>
    <defs>
      <radialGradient
        id="c"
        cx={0}
        cy={0}
        r={1}
        gradientUnits="userSpaceOnUse"
        gradientTransform="matrix(0 -15.8572 14.7484 0 15.25 27.232)"
      >
        <stop stopColor="#fd5" />
        <stop offset={0.1} stopColor="#fd5" />
        <stop offset={0.5} stopColor="#ff543e" />
        <stop offset={1} stopColor="#c837ab" />
      </radialGradient>
      <radialGradient
        id="d"
        cx={0}
        cy={0}
        r={1}
        gradientUnits="userSpaceOnUse"
        gradientTransform="rotate(78.681 -2.643 10.651)scale(7.08825 29.218)"
      >
        <stop stopColor="#3771c8" />
        <stop offset={0.128} stopColor="#3771c8" />
        <stop offset={1} stopColor="#60f" stopOpacity={0} />
      </radialGradient>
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
          result="effect1_dropShadow_3685_1351"
        />
        <feBlend
          in="BackgroundImageFix"
          in2="effect1_dropShadow_3685_1351"
          result="BackgroundImageFix"
        />
        <feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
      </filter>
    </defs>
  </svg>
);

export default InstagramColorfulIcon;
