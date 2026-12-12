import { useEffect } from 'react'

const SITE_URL = import.meta.env.VITE_SITE_URL ?? 'https://www.thedrippstore.com'
const SITE_NAME = 'The Dripp Store'
const JSON_LD_ID = 'support-page-breadcrumb-jsonld'

function upsertMeta(name, content) {
  if (!content) return
  let el = document.head.querySelector(`meta[name="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('name', name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function upsertBreadcrumbJsonLd(breadcrumbs) {
  if (!breadcrumbs?.length) return
  let el = document.getElementById(JSON_LD_ID)
  if (!el) {
    el = document.createElement('script')
    el.type = 'application/ld+json'
    el.id = JSON_LD_ID
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: `${SITE_URL}${path}`,
    })),
  })
}

// Minimal, dependency-free per-page SEO: sets the document title, meta
// description, canonical URL and breadcrumb structured data, restoring the
// previous title on unmount so navigating away doesn't leave a stale tab
// title or another page's structured data behind.
export function useSeo({ title, description, path, breadcrumbs }) {
  useEffect(() => {
    const previousTitle = document.title
    if (title) document.title = `${title} | ${SITE_NAME}`
    upsertMeta('description', description)
    if (path) upsertCanonical(`${SITE_URL}${path}`)
    upsertBreadcrumbJsonLd(breadcrumbs)
    return () => {
      document.title = previousTitle
      document.getElementById(JSON_LD_ID)?.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, path])
}
