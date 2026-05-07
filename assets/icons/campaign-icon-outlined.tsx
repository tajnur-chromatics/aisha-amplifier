import * as React from "react";
import { SVGProps } from "react";

const CampaignIconOutlined = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    fill="none"
    viewBox="0 0 20 20"
    {...props}
  >
    <path
      fill="currentColor"
      d="M14.968 10.625v-1.25h3.013v1.25zm.952 5.609-2.41-1.808.76-.996 2.41 1.807zm-1.683-9.695-.76-.997 2.41-1.808.76.997zM4.375 15.4v-3.253h-.85a1.45 1.45 0 0 1-1.064-.442 1.45 1.45 0 0 1-.442-1.065V9.359q0-.623.442-1.065a1.45 1.45 0 0 1 1.065-.442h3.22l3.735-2.227v8.75l-3.734-2.227H5.625V15.4zm4.856-3.247V7.846L7.093 9.102H3.526a.25.25 0 0 0-.177.08.25.25 0 0 0-.08.177v1.282q0 .096.08.176.081.08.177.08h3.567zm2.404.445V7.401q.49.444.79 1.118t.3 1.481-.3 1.48-.79 1.12"
    ></path>
  </svg>
);

export default CampaignIconOutlined;
