import * as React from "react";

const SendIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g clipPath="url(#clip0_2488_3510)">
      <path
        d="M14.0318 2.03536C12.5798 0.47136 1.65718 4.30203 1.66651 5.70003C1.67651 7.28603 5.93184 7.77336 7.11118 8.10469C7.82051 8.30403 8.01051 8.50736 8.17384 9.25136C8.91451 12.6194 9.28718 14.2954 10.1338 14.3327C11.4852 14.3927 15.4485 3.56136 14.0318 2.03536Z"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <path
        d="M7.6665 8.33333L9.99984 6"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <clipPath id="clip0_2488_3510">
        <rect width="16" height="16" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

export default SendIcon;
