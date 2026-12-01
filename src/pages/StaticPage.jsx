import { useParams } from 'react-router-dom'
import { getPageBySlug } from '../services/pageService'
import EmptyState from '../components/shared/EmptyState'

export default function StaticPage() {
  const { slug } = useParams()
  const page = getPageBySlug(slug)

  if (!page) {
    return <EmptyState title="Page not found" />
  }

  return (
    <div className="content-width px-4 py-10 max-w-2xl">
      <h1 className="font-display uppercase text-4xl font-extrabold mb-6">{page.title}</h1>
      <p className="text-muted">{page.body}</p>
    </div>
  )
}
