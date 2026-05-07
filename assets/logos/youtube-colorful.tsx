import * as React from "react";
import { cn } from "@/lib/utils";

const YoutubeColorfulIcon = ({
  className,
  ...props
}: React.SVGProps<SVGSVGElement>) => (
  <svg
    width="36"
    height="36"
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("text-neutral-900 dark:text-neutral-100", className)}
    {...props}
  >
    <g filter="url(#filter0_d_youtube_custom)">
      <rect
        width="36"
        height="36"
        rx="18"
        fill="white"
        fillOpacity="0.55"
        shapeRendering="crispEdges"
      />

      <g clipPath="url(#clip0_youtube_custom)">
        <path
          d="M24.1516 13.803C23.9685 13.1131 23.4344 12.5653 22.7631 12.3847C21.4004 12.024 18 12.024 18 12.024C18 12.024 14.5997 12.024 13.2371 12.3847C12.5657 12.5654 12.0316 13.1131 11.8485 13.803C11.4998 15.1127 11.4998 17.9997 11.4998 17.9997C11.4998 17.9997 11.4998 20.8867 11.8485 22.1964C12.0316 22.8863 12.5657 23.4139 13.2371 23.615C14.5997 23.9757 18 23.9757 18 23.9757C18 23.9757 21.4004 23.9757 22.7631 23.615C23.4344 23.4139 23.9685 22.8863 24.1516 22.1964C24.5003 20.8867 24.5003 17.9997 24.5003 17.9997C24.5003 17.9997 24.5003 15.1127 24.1516 13.803ZM16.1996 20.7564V15.243L20.2856 17.9997L16.1996 20.7564Z"
          fill="#FF0000"
        />
      </g>
    </g>

    <defs>
      <filter
        id="filter0_d_youtube_custom"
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
          result="effect1_dropShadow_youtube_custom"
        />
        <feBlend
          mode="normal"
          in="BackgroundImageFix"
          in2="effect1_dropShadow_youtube_custom"
          result="BackgroundImageFix"
        />
        <feBlend
          mode="normal"
          in="SourceGraphic"
          in2="BackgroundImageFix"
          result="shape"
        />
      </filter>

      <clipPath id="clip0_youtube_custom">
        <rect width="16" height="16" fill="white" transform="translate(10 10)" />
      </clipPath>
    </defs>
  </svg>
);

export default YoutubeColorfulIcon;
