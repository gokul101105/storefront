import { Link, useParams } from 'react-router-dom'
import { getPageBySlug } from '../services/pageService'
import EmptyState from '../components/shared/EmptyState'

export default function StaticPage() {
  const { slug } = useParams()
  const page = getPageBySlug(slug)

  if (!page) {
    return (
      <div className="wrap inner">
        <EmptyState
          title="Page not found"
          text="That page is not available."
          action={
            <Link className="button" to="/">
              Back to home
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="narrow inner">
      <p className="crumb">
        <Link to="/">Home</Link> / {page.title}
      </p>
      <h1>{page.title}</h1>
      <p>{page.body}</p>
    </div>
  )
}
