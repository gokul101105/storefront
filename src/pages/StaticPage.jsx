import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getPageBySlug } from '../services/pageService'
import EmptyState from '../components/shared/EmptyState'

export default function StaticPage() {
  const { slug } = useParams()
  // undefined = not fetched yet, null = fetched and doesn't exist.
  const [page, setPage] = useState(undefined)

  useEffect(() => {
    let current = true
    // eslint-disable-next-line react/set-state-in-effect
    setPage(undefined)
    getPageBySlug(slug)
      .then((result) => {
        if (current) setPage(result)
      })
      .catch(() => {
        if (current) setPage(null)
      })
    return () => {
      current = false
    }
  }, [slug])

  if (page === undefined) return null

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
      <p style={{ whiteSpace: 'pre-wrap' }}>{page.body}</p>
    </div>
  )
}
