import { Components } from "react-markdown";

function isSafeUrl(url: string | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url, window.location.origin);
    return ["http:", "https:", "mailto:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

// Custom components for ReactMarkdown to handle external links safely
export const markdownComponents: Components = {
  a: ({ href, children, ...props }) =>
    isSafeUrl(href) ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline" {...props}>
        {children}
      </a>
    ) : (
      <span className="text-primary">{children}</span>
    ),
};

export const gradientBorderAfter: React.CSSProperties = {
  content: '""',
  position: "absolute",
  inset: 0,
  padding: "1.5px",
  borderRadius: "9999px",
  background: "linear-gradient(90deg, #1877F2 0%, #FF004F 50%, #FF33D6 100%)",
  WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
  WebkitMaskComposite: "xor",
  maskComposite: "exclude",
  pointerEvents: "none",
};
