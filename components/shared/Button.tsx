import NextLink from "next/link";
import type { ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "default" | "large";

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  "aria-label"?: string;
}

const buttonVariantClasses: Record<ButtonVariant, string> = {
  primary: "btn btn-primary",
  secondary: "btn",
  ghost: "btn btn-ghost",
};

export function Button({
  variant = "secondary",
  size = "default",
  href,
  className = "",
  children,
  onClick,
  type = "button",
  disabled,
  "aria-label": ariaLabel,
}: ButtonProps) {
  const cls = [buttonVariantClasses[variant], size === "large" && "btn-lg", className].filter(Boolean).join(" ");

  if (href !== undefined) {
    const isExternal = /^https?:\/\//.test(href);
    const isInternal = href.startsWith("/") || href.startsWith("#");

    if (isExternal) {
      return (
        <a
          href={href}
          className={cls}
          aria-label={ariaLabel}
          target="_blank"
          rel="noopener noreferrer"
        >
          {children}
        </a>
      );
    }

    if (isInternal) {
      return (
        <NextLink href={href} className={cls} aria-label={ariaLabel}>
          {children}
        </NextLink>
      );
    }

    return (
      <a href={href} className={cls} aria-label={ariaLabel}>
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={cls}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}
