// A single contact-method or enquiry-topic card used on the Contact Us page.
export default function SupportContactCard({ icon: Icon, title, children, action }) {
  return (
    <div className="support-card">
      {Icon && <Icon size={22} aria-hidden="true" />}
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}
