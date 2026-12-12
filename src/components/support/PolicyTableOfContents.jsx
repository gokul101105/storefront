import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'

// Sticky, scroll-spy table of contents on desktop; a compact collapsible
// disclosure on mobile (same markup, styled differently per breakpoint).
export default function PolicyTableOfContents({ sections }) {
  const [open, setOpen] = useState(false)
  const [activeId, setActiveId] = useState(sections[0]?.id)

  useEffect(() => {
    const headings = sections.map((section) => document.getElementById(section.id)).filter(Boolean)
    if (!headings.length) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible) setActiveId(visible.target.id)
      },
      { rootMargin: '-96px 0px -70% 0px', threshold: 0 },
    )
    headings.forEach((heading) => observer.observe(heading))
    return () => observer.disconnect()
  }, [sections])

  return (
    <nav className="policy-toc" aria-label="Sections on this page">
      <button type="button" className="policy-toc-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        On this page
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <ul className={open ? 'is-open' : undefined}>
        {sections.map((section) => (
          <li key={section.id}>
            <a href={`#${section.id}`} aria-current={activeId === section.id ? 'true' : undefined} onClick={() => setOpen(false)}>
              {section.heading}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
