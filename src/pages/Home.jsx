import { useEffect, useState } from 'react'
import HeroBanner from '../components/home/HeroBanner'
import CategoryGrid from '../components/home/CategoryGrid'
import ProductSection from '../components/home/ProductSection'
import FeaturedCollection from '../components/home/FeaturedCollection'
import CustomDesignBanner from '../components/home/CustomDesignBanner'
import FeatureStrip from '../components/home/FeatureStrip'
import { getBannerByPlacement, getHeroBanners } from '../services/bannerService'
import { getCategories } from '../services/categoryService'

export default function Home() {
  const [heroBanners, setHeroBanners] = useState([])
  const featured = getBannerByPlacement('featured')
  const custom = getBannerByPlacement('custom')
  const categories = getCategories()

  useEffect(() => {
    let current = true
    getHeroBanners()
      .then((banners) => { if (current) setHeroBanners(banners) })
      .catch(() => { if (current) setHeroBanners([]) })
    return () => { current = false }
  }, [])

  return (
    <div className="page-home">
      <HeroBanner banners={heroBanners} />
      <CategoryGrid categories={categories} limit={5} />
      <ProductSection title="New Arrivals" tag="new" limit={8} />
      <ProductSection title="Bestsellers" tag="bestseller" limit={8} />
      <FeaturedCollection banner={featured} />
      <CustomDesignBanner banner={custom} />
      <FeatureStrip />
    </div>
  )
}
