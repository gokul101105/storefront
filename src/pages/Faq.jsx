import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getFaqs } from '../services/faqService'
import EmptyState from '../components/shared/EmptyState'

export default function Faq() {
  // undefined = not fetched yet.
  const [faqs, setFaqs] = useState(undefined)

  useEffect(() => {
    let current = true
    getFaqs()
      .then((rows) => {
        if (current) setFaqs(rows)
      })
      .catch(() => {
        if (current) setFaqs([])
      })
    return () => {
      current = false
    }
  }, [])

  if (faqs === undefined) return null

  return (
    <div className="narrow inner">
      <p className="crumb">
        <Link to="/">Home</Link> / FAQ
      </p>
      <h1>FAQ</h1>
      {faqs.length === 0 ? (
        <EmptyState title="No FAQs yet" text="Check back soon for answers to common questions." />
      ) : (
        <div className="faq-list">
          {faqs.map((item) => (
            <details key={item._id} className="faq-item">
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      )}
    </div>
  )
}
