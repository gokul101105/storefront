import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import SupportPageLayout from '../components/support/SupportPageLayout'
import FaqAccordion from '../components/support/FaqAccordion'
import { faqCategories } from '../content/faq'
import { whatsappLink } from '../config/support'

export default function FaqPage() {
  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState('all')
  const waLink = whatsappLink('Hi! I have a question about my order.')

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return faqCategories
      .filter((category) => categoryId === 'all' || category.id === categoryId)
      .map((category) => ({
        ...category,
        items: term
          ? category.items.filter(
              (item) => item.question.toLowerCase().includes(term) || item.answer.toLowerCase().includes(term),
            )
          : category.items,
      }))
      .filter((category) => category.items.length > 0)
  }, [query, categoryId])

  return (
    <SupportPageLayout
      title="Frequently Asked Questions"
      subtitle="Everything you need to know about shopping with The Dripp Store."
      description="Answers to common questions about orders, custom T-shirt printing, sizing, payments, shipping and returns at The Dripp Store."
      path="/faq"
    >
      <div className="faq-controls">
        <label className="faq-search">
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Search FAQs</span>
          <input
            type="search"
            placeholder="Search questions…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="faq-category-filters" role="group" aria-label="Filter by category">
          <button type="button" className={categoryId === 'all' ? 'is-active' : ''} onClick={() => setCategoryId('all')}>
            All
          </button>
          {faqCategories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={categoryId === category.id ? 'is-active' : ''}
              onClick={() => setCategoryId(category.id)}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      <FaqAccordion categories={filtered} />

      <div className="support-cta">
        <h2>Still have questions?</h2>
        <p>Our team is here to help.</p>
        <div className="support-cta-actions">
          <Link className="button" to="/contact-us">
            Contact Us
          </Link>
          {waLink && (
            <a className="button secondary" href={waLink} target="_blank" rel="noreferrer">
              Chat on WhatsApp
            </a>
          )}
        </div>
      </div>
    </SupportPageLayout>
  )
}
