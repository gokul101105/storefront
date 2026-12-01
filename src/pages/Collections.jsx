import CollectionCard from '../components/listing/CollectionCard'
import { getCollections } from '../services/collectionService'

export default function Collections() {
  const collections = getCollections()

  return (
    <div className="content-width px-4 py-10">
      <h1 className="font-display uppercase text-4xl font-extrabold mb-8">All Collections</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {collections.map((c) => (
          <CollectionCard key={c.slug} collection={c} />
        ))}
      </div>
    </div>
  )
}
