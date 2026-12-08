import { LAB_OFFICE } from "@/lib/contact";
import { getPrincipalInvestigator } from "@/lib/data";

// The footer at the end of each page on phones (wider screens show the address in the sidebar).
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
        <p>
          {LAB_OFFICE.building}, {LAB_OFFICE.room}
        </p>
        <p>{LAB_OFFICE.city}</p>
        {email && (
          <p>
            <a href={`mailto:${email}`}>{email}</a>
          </p>
        )}
      </address>
    </footer>
  );
}
