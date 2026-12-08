import MuiCard from "@mui/material/Card";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  id?: string;
}

export function Card({ children, className, id }: CardProps) {
  const classes = ["base-card", className].filter(Boolean).join(" ");
  return (
    <MuiCard id={id} className={classes}>
      <div className="base-card-bar" aria-hidden="true" />
      {children}
    </MuiCard>
  );
}
