import { Link } from 'react-router-dom'
import { useSeo } from '../../lib/useSeo'
import { relatedSupportLinks } from '../../config/support'

// Shared shell for every support/policy page: breadcrumb, title, subtitle,
// SEO (title/description/canonical/breadcrumb schema), the page's own
// content, and a closing "related support links" row. `wide` switches the
// outer container for pages that need room for a table-of-contents sidebar.
export default function SupportPageLayout({ title, subtitle, description, path, wide, children }) {
  useSeo({
    title,
    description,
    path,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: title, path },
    ],
  })

  return (
    <div className={(wide ? 'wrap' : 'narrow') + ' inner support-page'}>
      <p className="crumb">
        <Link to="/">Home</Link> / {title}
      </p>
      <header className="support-page-header">
        <h1>{title}</h1>
        {subtitle && <p className="support-page-subtitle">{subtitle}</p>}
      </header>
      {children}
      <section className="support-related" aria-label="Related support links">
        <h2>More help</h2>
        <ul>
          {relatedSupportLinks
            .filter((link) => link.to !== path)
            .map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
        </ul>
      </section>
    </div>
  )
}
