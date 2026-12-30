import React from "react";

export default function CompanyLogo({ name, domain }) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [domain]);
  const validDomain = typeof domain === "string" && /^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(domain);
  const initials = (name || "Drive").trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
  return <span className="cf-company-mark" aria-hidden="true">
    {validDomain && !failed ? <img src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} /> : initials}
  </span>;
}
