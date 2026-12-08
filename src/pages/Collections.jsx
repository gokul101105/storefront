import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import CollectionCard from '../components/listing/CollectionCard'
import EmptyState from '../components/shared/EmptyState'
import { getCollections } from '../services/collectionService'
import { getSelectedProductIds } from '../services/productService'
import Shop from './Shop'

export default function Collections() {
  const [searchParams] = useSearchParams()
  const [collections, setCollections] = useState(null)

  useEffect(() => {
    let current = true
    getCollections()
      .then((rows) => {
        if (current) setCollections(rows)
      })
      .catch(() => {
        if (current) setCollections([])
      })
    return () => {
      current = false
    }
  }, [])

  if (getSelectedProductIds(searchParams).length) return <Shop sectionTitle="Collections" />
  if (!collections) return null

  return (
    <div className="wrap inner">
      <p className="crumb">
        <Link to="/">Home</Link> / Collections
      </p>
      <h1>All collections</h1>
      {collections.length === 0 ? (
        <EmptyState title="No collections" text="Collections will appear here when the catalogue is available." />
      ) : (
        <div className="collection-grid" style={{ marginTop: '26px' }}>
          {collections.map((c) => (
            <CollectionCard key={c.slug} collection={c} />
          ))}
        </div>
      )}
    </div>
  )
}
