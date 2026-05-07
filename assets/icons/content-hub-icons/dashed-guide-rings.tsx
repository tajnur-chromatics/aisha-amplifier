import * as React from "react";

/**
 * Three concentric dashed guide rings used behind the realtime
 * interaction radial chart. Rendered as an absolutely-positioned,
 * pointer-events-none decorative layer.
 */
const DashedGuideRings = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 180 180"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <circle
      cx="90"
      cy="90"
      r="76"
      stroke="currentColor"
      strokeOpacity="0.55"
      strokeWidth="1.25"
      strokeDasharray="1.5 4"
    />
    <circle
      cx="90"
      cy="90"
      r="62"
      stroke="currentColor"
      strokeOpacity="0.45"
      strokeWidth="1.25"
      strokeDasharray="1.5 4"
    />
    <circle
      cx="90"
      cy="90"
      r="48"
      stroke="currentColor"
      strokeOpacity="0.35"
      strokeWidth="1.25"
      strokeDasharray="1.5 4"
    />
  </svg>
);

export default DashedGuideRings;
