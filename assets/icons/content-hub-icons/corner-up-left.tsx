import * as React from "react";

const CornerUpLeft = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    width={16}
    height={16}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M13.3337 12V10.6667C13.3337 9.95942 13.0527 9.28115 12.5526 8.78105C12.0525 8.28095 11.3742 8 10.667 8H2.66699"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6.00033 11.3307L2.66699 7.9974L6.00033 4.66406"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default CornerUpLeft;
