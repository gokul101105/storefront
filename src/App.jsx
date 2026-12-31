import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Categories from './pages/Categories'
import Collections from './pages/Collections'
import CollectionDetail from './pages/CollectionDetail'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderResult from './pages/OrderResult'
import Login from './pages/Login'
import Account from './pages/Account'
import AccountSettings from './pages/AccountSettings'
import Wishlist from './pages/Wishlist'
import AccountOrders from './pages/AccountOrders'
import AccountOrderDetail from './pages/AccountOrderDetail'
import StaticPage from './pages/StaticPage'
import Contact from './pages/Contact'
import CustomDesign from './pages/CustomDesign'
import ContactUsPage from './pages/ContactUsPage'
import FaqPage from './pages/FaqPage'
import ShippingPolicyPage from './pages/ShippingPolicyPage'
import ReturnRefundPolicyPage from './pages/ReturnRefundPolicyPage'
import PrivacyPolicyPage from './pages/PrivacyPolicyPage'
import TermsConditionsPage from './pages/TermsConditionsPage'
import TrackOrderPage from './pages/TrackOrderPage'
import AboutPage from './pages/AboutPage'
import ProtectedRoute from './components/account/ProtectedRoute'
import ComingSoonGate from './components/layout/ComingSoonGate'

export default function App() {
  return <ComingSoonGate><Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/collections/:slug" element={<CollectionDetail />} />
        <Route path="/products/:slug" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order/:id/result" element={<OrderResult />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <Account />
            </ProtectedRoute>
          }
        />
        <Route
          path="/account/settings"
          element={
            <ProtectedRoute>
              <AccountSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/account/orders"
          element={
            <ProtectedRoute>
              <AccountOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/account/orders/:id"
          element={
            <ProtectedRoute>
              <AccountOrderDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          }
        />
        <Route path="/pages/about" element={<AboutPage />} />
        <Route path="/pages/:slug" element={<StaticPage />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/custom" element={<CustomDesign />} />
        <Route path="/contact-us" element={<ContactUsPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/shipping-policy" element={<ShippingPolicyPage />} />
        <Route path="/return-and-refund-policy" element={<ReturnRefundPolicyPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms-and-conditions" element={<TermsConditionsPage />} />
        <Route path="/track-order" element={<TrackOrderPage />} />
      </Route>
  </Routes></ComingSoonGate>
}
