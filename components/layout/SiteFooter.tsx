import { getPrincipalInvestigator } from "@/lib/data";

// The footer at the end of every page: who we are and where to find us.
export function SiteFooter() {
  const email = getPrincipalInvestigator()?.email;

  return (
    <footer className="site-footer">
      <div className="site-footer-block">
        <p className="site-footer-name">GoenkaLab</p>
        <p>Department of Electrical and Computer Engineering</p>
        <p>Princeton University</p>
      </div>
      <address className="site-footer-block not-italic">
        <p>Engineering Quadrangle, B218</p>
        <p>Princeton, NJ 08544</p>
        {email && (
          <p>
            <a href={`mailto:${email}`}>{email}</a>
          </p>
        )}
      </address>
    </footer>
  );
}
