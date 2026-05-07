import * as React from "react";

const NewAiIcon = (props: React.SVGProps<SVGSVGElement>) => {
  const id = React.useId();

  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 16 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M4.27539 1.47583C5.77003 0.614999 7.486 0.216235 9.20703 0.330322C10.8207 0.437363 12.3709 0.99045 13.6855 1.92505L13.9453 2.11743L13.9521 2.12231C14.2576 2.33399 14.5165 2.60599 14.7119 2.92212C14.9073 3.23836 15.0353 3.59222 15.0879 3.96021L15.0889 3.96704C15.3961 5.62827 15.1798 7.34425 14.4697 8.8772C13.804 10.3142 12.7352 11.5239 11.3965 12.3616L11.125 12.5247C9.63023 13.3856 7.91358 13.7843 6.19238 13.6702C4.57874 13.5631 3.02847 13.0101 1.71387 12.0754L1.45508 11.8831L1.44727 11.8782L1.22754 11.7083C1.01674 11.5275 0.83503 11.3146 0.688477 11.0774C0.49312 10.7612 0.365155 10.4082 0.3125 10.0403L0.310547 10.0334L0.259766 9.72095C0.0329917 8.15812 0.264111 6.56037 0.929688 5.12329C1.63969 3.59041 2.80874 2.31584 4.27441 1.47583H4.27539Z"
        fill={`url(#paint0-${id})`}
        fillOpacity={0.3}
        stroke={`url(#paint1-${id})`}
        strokeWidth={0.35}
      />

      <circle
        cx={7.23333}
        cy={7.58343}
        r={3.73333}
        fill={`url(#paint2-${id})`}
      />

      <path
        d="M4.2002 7.70005C6.394 7.70005 7.35019 6.7771 7.35019 4.55005C7.35019 6.7771 8.29974 7.70005 10.5002 7.70005C8.29974 7.70005 7.35019 8.6496 7.35019 10.85C7.35019 8.6496 6.394 7.70005 4.2002 7.70005Z"
        fill="white"
      />

      <defs>
        <linearGradient
          id={`paint0-${id}`}
          x1={15.2676}
          y1={2.01329e-8}
          x2={0.632424}
          y2={11.7953}
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="currentColor" stopOpacity={0.9} />
          <stop offset={1} stopColor="currentColor" stopOpacity={0.25} />
        </linearGradient>

        <linearGradient
          id={`paint1-${id}`}
          x1={15.05}
          y1={3.2248}
          x2={0.484442}
          y2={11.3592}
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="currentColor" stopOpacity={0.8} />
          <stop offset={1} stopColor="currentColor" stopOpacity={0} />
        </linearGradient>

        <linearGradient
          id={`paint2-${id}`}
          x1={7.23333}
          y1={3.8501}
          x2={7.23333}
          y2={11.3168}
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="currentColor" stopOpacity={1} />
          <stop offset={1} stopColor="currentColor" stopOpacity={0.6} />
        </linearGradient>
      </defs>
    </svg>
  );
};

export default NewAiIcon;
