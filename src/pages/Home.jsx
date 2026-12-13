import { useEffect, useState } from 'react'
import HeroBanner from '../components/home/HeroBanner'
import CategoryGrid from '../components/home/CategoryGrid'
import ProductSection from '../components/home/ProductSection'
import CollectionShowcase from '../components/home/CollectionShowcase'
import CustomDesignBanner from '../components/home/CustomDesignBanner'
import FeatureStrip from '../components/home/FeatureStrip'
import { getBannerByPlacement, getHeroBanners } from '../services/bannerService'
import { getHomeCategories } from '../services/categoryService'
import { getHomeSections } from '../services/contentService'
import { getCollections } from '../services/collectionService'
import { parseSectionLink } from '../lib/sectionLink'

export default function Home() {
  // null = not loaded yet (render a space-reserving skeleton); [] = loaded,
  // genuinely nothing to show. Starting these at [] made every section's
  // loading state indistinguishable from "really is empty", so each one
  // flashed its empty state and then popped in once data arrived — the
  // dominant source of this page's layout shift.
  const [heroBanners, setHeroBanners] = useState(null)
  const [categories, setCategories] = useState(null)
  const [sections, setSections] = useState([])
  const [collections, setCollections] = useState([])
  const custom = getBannerByPlacement('custom')

  useEffect(() => {
    let current = true
    getHeroBanners()
      .then((banners) => { if (current) setHeroBanners(banners) })
      .catch(() => { if (current) setHeroBanners([]) })
    return () => { current = false }
  }, [])

  useEffect(() => {
    let current = true
    getHomeCategories()
      .then((rows) => { if (current) setCategories(rows) })
      .catch(() => { if (current) setCategories([]) })
    return () => { current = false }
  }, [])

  useEffect(() => {
    let current = true
    getHomeSections()
      .then((rows) => { if (current) setSections(rows) })
      .catch(() => { if (current) setSections([]) })
    return () => { current = false }
  }, [])

  useEffect(() => {
    let current = true
    getCollections()
      .then((rows) => { if (current) setCollections(rows) })
      .catch(() => { if (current) setCollections([]) })
    return () => { current = false }
  }, [])

  return (
    <div className="page-home">
      <HeroBanner banners={heroBanners} />
      <CategoryGrid categories={categories} />
      {sections.map((item) => {
        const { linkTo, tag, productIds } = parseSectionLink(item.link)
        // The admin's Section tab "Customization Banner" item (bare /custom
        // link) lets the banner be positioned and toggled like any other
        // homepage section instead of always sitting fixed before the footer.
        if (linkTo === '/custom') {
          return <CustomDesignBanner key={item._id} banner={custom} />
        }
        if (productIds.length > 0 || tag) {
          return <ProductSection key={item._id} title={item.label} tag={tag} productIds={productIds} linkTo={linkTo} />
        }
        return null
      })}
      {/* The admin's Section tab "Collections" item (bare /collections link,
          no tag/products override) gates whether collection showcases appear
          at all; when active, every active collection gets its own full
          showcase (title + description + its own products), same format as
          the original hardcoded "The Print Edit" block used to be. */}
      {sections.some((item) => {
        const { linkTo, tag, productIds } = parseSectionLink(item.link)
        return linkTo === '/collections' && !tag && productIds.length === 0
      }) && collections.map((c) => <CollectionShowcase key={c.slug} slug={c.slug} />)}
      <FeatureStrip />
    </div>
  )
}
