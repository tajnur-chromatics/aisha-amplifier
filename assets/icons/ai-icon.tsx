import * as React from "react";
import { useId } from "react";

const AiIcon = (props: React.SVGProps<SVGSVGElement>) => {
  const id = useId();
  const gradientId0 = `paint0_linear_ai_icon_${id}`;
  const gradientId1 = `paint1_linear_ai_icon_${id}`;
  const gradientId2 = `paint2_linear_ai_icon_${id}`;

  return (
    <svg
      width={18}
      height={16}
      viewBox="0 0 18 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M4.88574 1.68677C6.59398 0.702868 8.55546 0.246783 10.5225 0.377197C12.4895 0.507681 14.3741 1.2183 15.9375 2.41919L16.0596 2.26099L15.9375 2.42017L15.9453 2.42505C16.2945 2.66702 16.5902 2.97868 16.8135 3.34009C17.0088 3.65621 17.1454 4.00462 17.2168 4.36841L17.2432 4.52563L17.2441 4.53345C17.5953 6.43192 17.3485 8.39288 16.5371 10.1448C15.7256 11.8967 14.39 13.3537 12.7148 14.3137H12.7139C11.0056 15.2976 9.04416 15.7538 7.07715 15.6233C5.11005 15.4928 3.22549 14.7813 1.66211 13.5803L1.6543 13.5754L1.52637 13.4807C1.23282 13.2541 0.981526 12.9766 0.786133 12.6604C0.562875 12.2991 0.416626 11.8953 0.356445 11.4749L0.355469 11.4661L0.296875 11.1096C0.0377238 9.32347 0.30274 7.49714 1.06348 5.85474C1.87498 4.10302 3.21073 2.64667 4.88574 1.68677Z"
        fill={`url(#${gradientId0})`}
        fillOpacity={0.4}
        stroke={`url(#${gradientId1})`}
        strokeWidth={0.4}
      />
      <circle cx={8.26667} cy={8.66681} r={4.26667} fill={`url(#${gradientId2})`} />
      <path
        d="M4.80017 8.79995C7.30737 8.79995 8.40017 7.74515 8.40017 5.19995C8.40017 7.74515 9.48537 8.79995 12.0002 8.79995C9.48537 8.79995 8.40017 9.88515 8.40017 12.4C8.40017 9.88515 7.30737 8.79995 4.80017 8.79995Z"
        fill="white"
      />
      <defs>
        <linearGradient
          id={gradientId0}
          x1={17.4487}
          y1={0.000104659}
          x2={0.722771}
          y2={13.4804}
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="white" />
          <stop offset={1} stopColor="white" />
        </linearGradient>
        <linearGradient
          id={gradientId1}
          x1={17.2}
          y1={3.68559}
          x2={0.553648}
          y2={12.982}
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="white" />
          <stop offset={1} stopColor="white" stopOpacity={0} />
        </linearGradient>
        <linearGradient
          id={gradientId2}
          x1={8.26667}
          y1={4.40015}
          x2={8.26667}
          y2={12.9335}
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#6366F1" />
          <stop offset={1} stopColor="#9F00FF" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export default AiIcon;
