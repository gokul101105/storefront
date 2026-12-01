import HeroBanner from '../components/home/HeroBanner'
import CategoryGrid from '../components/home/CategoryGrid'
import ProductSection from '../components/home/ProductSection'
import FeaturedCollection from '../components/home/FeaturedCollection'
import CustomDesignBanner from '../components/home/CustomDesignBanner'
import FeatureStrip from '../components/home/FeatureStrip'
import { getBannerByPlacement, getBannersByPlacement } from '../services/bannerService'
import { getCategories } from '../services/categoryService'

export default function Home() {
  const heroBanners = getBannersByPlacement('hero')
  const featured = getBannerByPlacement('featured')
  const custom = getBannerByPlacement('custom')
  const categories = getCategories()

  return (
    <>
      <HeroBanner banners={heroBanners} />
      <CategoryGrid categories={categories} limit={4} />
      <ProductSection title="New Arrivals" tag="new" limit={8} />
      <ProductSection title="Bestsellers" tag="bestseller" limit={8} />
      <FeaturedCollection banner={featured} />
      <CustomDesignBanner banner={custom} />
      <FeatureStrip />
    </>
  )
}
