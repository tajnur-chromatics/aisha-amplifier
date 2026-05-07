import * as React from "react";
const GoalBlur = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 16 17"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <circle
      cx={6.54545}
      cy={7.04545}
      r={6.54545}
      fill="url(#paint0_linear_2705_51592)"
    />
    <foreignObject x={0.0606061} y={1.06061} width={16.9697} height={16.9696}>
      <div
        style={{
          backdropFilter: "blur(0.97px)",
          clipPath: "url(#bgblur_0_2705_51592_clip_path)",
          height: "100%",
          width: "100%",
        }}
      />
    </foreignObject>
    <g data-figma-bg-blur-radius={1.93939}>
      <circle
        cx={8.54545}
        cy={9.54545}
        r={6.42424}
        fill="url(#paint1_linear_2705_51592)"
        fillOpacity={0.1}
      />
      <circle
        cx={8.54545}
        cy={9.54545}
        r={6.42424}
        fill="url(#paint2_linear_2705_51592)"
        fillOpacity={0.2}
      />
      <circle
        cx={8.54545}
        cy={9.54545}
        r={6.42424}
        stroke="url(#paint3_linear_2705_51592)"
        strokeWidth={0.242424}
      />
    </g>
    <g filter="url(#filter1_di_2705_51592)">
      <path
        d="M6.84843 6.15137C7.11257 6.15137 7.33328 6.39379 7.33518 6.58838V6.96795H11.0879C11.2008 6.968 11.2549 7.09422 11.1717 7.1638L9.64331 8.44128C9.58978 8.48601 9.58976 8.56287 9.64331 8.60756L11.1712 9.88246C11.2545 9.952 11.2005 10.0784 11.0875 10.0784H7.33328V12.4544C7.33328 12.7222 7.11621 12.9392 6.84843 12.9392C6.58066 12.9392 6.36359 12.7222 6.36359 12.4544V6.58838C6.36359 6.34804 6.58431 6.15139 6.84843 6.15137Z"
        fill="white"
      />
    </g>
    <defs>
      <clipPath
        id="bgblur_0_2705_51592_clip_path"
        transform="translate(-0.0606061 -1.06061)"
      >
        <circle cx={8.54545} cy={9.54545} r={6.42424} />
      </clipPath>
      <filter
        id="filter1_di_2705_51592"
        x={4.42419}
        y={6.15137}
        width={8.7273}
        height={10.6666}
        filterUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feFlood floodOpacity={0} result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset dy={1.93939} />
        <feGaussianBlur stdDeviation={0.969697} />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
        />
        <feBlend
          mode="normal"
          in2="BackgroundImageFix"
          result="effect1_dropShadow_2705_51592"
        />
        <feBlend
          mode="normal"
          in="SourceGraphic"
          in2="effect1_dropShadow_2705_51592"
          result="shape"
        />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset dy={0.484848} />
        <feGaussianBlur stdDeviation={0.484848} />
        <feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.1 0"
        />
        <feBlend
          mode="normal"
          in2="shape"
          result="effect2_innerShadow_2705_51592"
        />
      </filter>
      <linearGradient
        id="paint0_linear_2705_51592"
        x1={0}
        y1={7.04545}
        x2={13.0909}
        y2={7.04545}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#FF9494" />
        <stop offset={0.7} stopColor="#EF4444" />
      </linearGradient>
      <linearGradient
        id="paint1_linear_2705_51592"
        x1={8.54545}
        y1={3}
        x2={8.54545}
        y2={16.0909}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="white" />
        <stop offset={1} stopColor="white" stopOpacity={0} />
      </linearGradient>
      <linearGradient
        id="paint2_linear_2705_51592"
        x1={1.75758}
        y1={3.72727}
        x2={14.6061}
        y2={16.3333}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopOpacity={0} />
        <stop offset={1} stopColor="#5A74C8" />
      </linearGradient>
      <linearGradient
        id="paint3_linear_2705_51592"
        x1={8.54545}
        y1={3}
        x2={8.54545}
        y2={16.0909}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="white" />
        <stop offset={1} stopColor="white" stopOpacity={0} />
      </linearGradient>
    </defs>
  </svg>
);
export default GoalBlur;
