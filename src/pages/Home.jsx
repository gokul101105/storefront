import { useEffect, useState } from 'react'
import HeroBanner from '../components/home/HeroBanner'
import CategoryGrid from '../components/home/CategoryGrid'
import ProductSection from '../components/home/ProductSection'
import CollectionShowcase from '../components/home/CollectionShowcase'
import CustomDesignBanner from '../components/home/CustomDesignBanner'
import FeatureStrip from '../components/home/FeatureStrip'
import { getBannerByPlacement, getHeroBanners } from '../services/bannerService'
import { getHomeCategories } from '../services/categoryService'

export default function Home() {
  const [heroBanners, setHeroBanners] = useState([])
  const [categories, setCategories] = useState([])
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

  return (
    <div className="page-home">
      <HeroBanner banners={heroBanners} />
      <CategoryGrid categories={categories} />
      <ProductSection title="New Arrivals" tag="new" limit={5} className="new-arrivals" hidePhoto />
      <ProductSection title="Bestsellers" tag="bestseller" limit={8} hidePhoto />
      <CollectionShowcase />
      <CustomDesignBanner banner={custom} />
      <FeatureStrip />
    </div>
  )
}
