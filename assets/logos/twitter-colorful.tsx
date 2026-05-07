import * as React from "react";
import { cn } from "@/lib/utils";

const TwitterColorfulIcon = ({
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
    <g filter="url(#filter0_d_3685_1343)">
      <rect
        width="36"
        height="36"
        rx="18"
        fill="white"
        fillOpacity="0.55"
        shapeRendering="crispEdges"
      />
      <g clipPath="url(#clip0_3685_1343)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M13.3346 10.6665C12.6274 10.6665 11.9491 10.9475 11.449 11.4476C10.9489 11.9476 10.668 12.6259 10.668 13.3332V22.6665C10.668 23.3737 10.9489 24.052 11.449 24.5521C11.9491 25.0522 12.6274 25.3332 13.3346 25.3332H22.668C23.3752 25.3332 24.0535 25.0522 24.5536 24.5521C25.0537 24.052 25.3346 23.3737 25.3346 22.6665V13.3332C25.3346 12.6259 25.0537 11.9476 24.5536 11.4476C24.0535 10.9475 23.3752 10.6665 22.668 10.6665H13.3346ZM13.112 12.9998C13.039 13.027 12.9734 13.0707 12.9203 13.1277C12.8672 13.1847 12.8282 13.2533 12.8063 13.328C12.7844 13.4027 12.7803 13.4815 12.7942 13.5581C12.8082 13.6347 12.8398 13.707 12.8866 13.7692L16.6293 18.7358L12.686 22.9658L12.6566 22.9998H14.0213L17.2413 19.5472L19.716 22.8325C19.7734 22.9085 19.8513 22.9666 19.9406 22.9998H22.8886C22.9615 22.9726 23.027 22.9287 23.0799 22.8716C23.1328 22.8146 23.1717 22.746 23.1935 22.6713C23.2152 22.5966 23.2192 22.5179 23.2052 22.4413C23.1912 22.3648 23.1595 22.2926 23.1126 22.2305L19.37 17.2638L23.346 12.9998H21.9793L18.7593 16.4532L16.2833 13.1678C16.226 13.0915 16.148 13.0333 16.0586 12.9998H13.112ZM20.3653 22.0318L14.2886 13.9678H15.6346L21.7106 22.0312L20.3653 22.0318Z"
          fill="#252528"
        />
      </g>
    </g>
    <defs>
      <filter
        id="filter0_d_3685_1343"
        x="-1"
        y="-0.5"
        width="38"
        height="38"
        filterUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feFlood floodOpacity="0" result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset dy="0.5" />
        <feGaussianBlur stdDeviation="0.5" />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.1 0"
        />
        <feBlend
          mode="normal"
          in2="BackgroundImageFix"
          result="effect1_dropShadow_3685_1343"
        />
        <feBlend
          mode="normal"
          in="BackgroundImageFix"
          in2="effect1_dropShadow_3685_1343"
          result="BackgroundImageFix"
        />
        <feBlend
          mode="normal"
          in="SourceGraphic"
          in2="BackgroundImageFix"
          result="shape"
        />
      </filter>
      <clipPath id="clip0_3685_1343">
        <rect
          width="16"
          height="16"
          fill="white"
          transform="translate(10 10)"
        />
      </clipPath>
    </defs>
  </svg>
);

export default TwitterColorfulIcon;
