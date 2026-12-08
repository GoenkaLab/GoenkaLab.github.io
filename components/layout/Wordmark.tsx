"use client";

import Link from "next/link";

export function Wordmark({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link href="/" className="lab-topbar-brand" aria-label="GoenkaLab home" onClick={onNavigate}>
      <span className="lab-topbar-wordmark">GoenkaLab</span>
    </Link>
  );
}
