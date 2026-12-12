// Renders FAQ categories as grouped accordions, reusing the storefront's
// existing .faq-list/.faq-item (native <details>) styling.
export default function FaqAccordion({ categories }) {
  if (!categories.length) {
    return <p className="muted">No questions match your search. Try a different term or category.</p>
  }

  return (
    <div className="faq-groups">
      {categories.map((category) => (
        <section key={category.id} aria-labelledby={`faq-${category.id}`}>
          <h2 id={`faq-${category.id}`}>{category.label}</h2>
          <div className="faq-list">
            {category.items.map((item) => (
              <details key={item.question} className="faq-item">
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
