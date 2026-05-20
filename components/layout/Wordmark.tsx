import Link from "next/link";

export function Wordmark({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/"
      className="lab-topbar-brand"
      aria-label="Goenka Lab home"
      onClick={onNavigate}
    >
      <span className="lab-topbar-logo" aria-hidden="true">
        G
      </span>
      <span className="lab-topbar-wordmark">Goenka Lab</span>
    </Link>
  );
}
