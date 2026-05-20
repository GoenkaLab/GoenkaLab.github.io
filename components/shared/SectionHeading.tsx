import type { ReactNode } from "react";

interface SectionHeadingProps {
  children: ReactNode;
  size?: "md" | "lg";
}

export function SectionHeading({
  children,
  size = "md",
}: SectionHeadingProps) {
  const sizeClass = size === "lg" ? "section-heading-lg" : "section-heading-md";

  return (
    <h2 className={`section-heading ${sizeClass} font-mono`}>{children}</h2>
  );
}
