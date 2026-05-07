import * as React from "react";

const ImageLayer = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g clipPath="url(#clip0_4260_66229)">
      <path
        d="M18.6004 17.5206V18.6687C18.6004 19.2901 18.0967 19.7937 17.4754 19.7937H4.08789C3.46655 19.7937 2.96289 19.2901 2.96289 18.6687V7.71875C2.96289 7.09741 3.46655 6.59375 4.08789 6.59375H5.23363"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeMiterlimit={10}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.9129 17.3953H6.52539C5.90405 17.3953 5.40039 16.8916 5.40039 16.2703V5.32031C5.40039 4.69897 5.90405 4.19531 6.52539 4.19531H19.9129C20.5342 4.19531 21.0379 4.69897 21.0379 5.32031V16.2703C21.0379 16.8916 20.5342 17.3953 19.9129 17.3953Z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeMiterlimit={10}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.40039 14.0953L9.60039 10.7953L12.0004 12.8953L16.8004 8.69531L21.0379 11.6953"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeMiterlimit={10}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.9998 8.99375C12.6625 8.99375 13.1998 8.45649 13.1998 7.79375C13.1998 7.13101 12.6625 6.59375 11.9998 6.59375C11.3371 6.59375 10.7998 7.13101 10.7998 7.79375C10.7998 8.45649 11.3371 8.99375 11.9998 8.99375Z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeMiterlimit={10}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <clipPath id="clip0_4260_66229">
        <rect
          width={19.2}
          height={19.2}
          fill="white"
          transform="translate(2.40039 2.39844)"
        />
      </clipPath>
    </defs>
  </svg>
);

export default ImageLayer;
