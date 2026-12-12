import PolicyTableOfContents from './PolicyTableOfContents'

function Block({ block }) {
  if (typeof block === 'string') return <p>{block}</p>
  if (block.list) {
    return (
      <ul>
        {block.list.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    )
  }
  if (block.ordered) {
    return (
      <ol>
        {block.ordered.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    )
  }
  return null
}

// Renders a policy's sections with stable heading ids, paired with a sticky
// (desktop) / collapsible (mobile) table of contents built from the same
// section list — used by all four long-form policy pages.
export default function PolicyDocument({ sections, intro, lastUpdated }) {
  return (
    <div className="policy-layout">
      <PolicyTableOfContents sections={sections} />
      <div className="policy-content">
        {lastUpdated && <p className="policy-updated">Last updated: {lastUpdated}</p>}
        {intro}
        {sections.map((section) => (
          <section key={section.id} id={section.id}>
            <h2>{section.heading}</h2>
            {section.body.map((block, index) => (
              <Block key={index} block={block} />
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
