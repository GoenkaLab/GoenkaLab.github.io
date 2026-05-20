import MuiCard from "@mui/material/Card";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  const classes = ["base-card", className].filter(Boolean).join(" ");
  return (
    <MuiCard className={classes}>
      <div className="base-card-bar" aria-hidden="true" />
      {children}
    </MuiCard>
  );
}
