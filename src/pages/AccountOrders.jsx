import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, Search } from 'lucide-react'
import { getOrders } from '../services/orderService'
import { getProducts } from '../services/productService'
import { useAuthStore } from '../store/authStore'
import AccountSidebar from '../components/account/AccountSidebar'
import OrderCard from '../components/account/OrderCard'
import OrderCardSkeleton from '../components/account/OrderCardSkeleton'
import EmptyState from '../components/shared/EmptyState'
import ErrorState from '../components/shared/ErrorState'
import { ORDER_STATUS_FILTERS } from '../lib/orderDisplay'

export default function AccountOrders() {
  const phone = useAuthStore((s) => s.phone)
  // undefined = not fetched yet, null = fetch failed.
  const [orders, setOrders] = useState(undefined)
  const [products, setProducts] = useState([])
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('newest')
  const [query, setQuery] = useState('')

  function load() {
    setOrders(undefined)
    getOrders(phone)
      .then(setOrders)
      .catch(() => setOrders(null))
  }

  useEffect(load, [phone])

  // Only used for a graceful product-image lookup in each order card, so no
  // loading gate is needed here.
  useEffect(() => {
    let current = true
    getProducts()
      .then((rows) => {
        if (current) setProducts(rows)
      })
      .catch(() => {
        if (current) setProducts([])
      })
    return () => {
      current = false
    }
  }, [])

  const filtered = useMemo(() => {
    if (!orders) return []
    const activeFilter = ORDER_STATUS_FILTERS.find(([key]) => key === filter)
    const q = query.trim().toLowerCase()
    return orders
      .filter((o) => (activeFilter ? activeFilter[2](o.status) : true))
      .filter((o) => (q ? o.orderId.toLowerCase().includes(q) : true))
      .sort((a, b) => {
        const diff = new Date(a.placedAt) - new Date(b.placedAt)
        return sort === 'newest' ? -diff : diff
      })
  }, [orders, filter, sort, query])

  function resetFilters() {
    setFilter('all')
    setQuery('')
  }

  function handleOrderUpdated(updated) {
    setOrders((rows) => rows.map((o) => (o.orderId === updated.orderId ? updated : o)))
  }

  const totalCount = orders?.length ?? 0

  return (
    <div className="wrap inner">
      <p className="crumb">
        <Link to="/">Home</Link> / My Orders
      </p>
      <h1 className="account-heading">Your orders</h1>
      <p className="account-subtitle">
        {orders === undefined
          ? 'Loading your order history.'
          : totalCount === 0
            ? 'Orders you place will appear here.'
            : `${totalCount} order${totalCount === 1 ? '' : 's'} placed so far.`}
      </p>

      <div className="account-dashboard">
        <AccountSidebar />

        <div className="account-main">
          {orders === null && <ErrorState message="We couldn't load your orders." retry={load} />}

          {orders === undefined && <OrderCardSkeleton />}

          {orders && orders.length === 0 && (
            <EmptyState
              icon={<Package size={24} aria-hidden="true" />}
              title="No orders yet"
              text="Orders you place will appear here."
              action={
                <Link className="button" to="/shop">
                  Start shopping
                </Link>
              }
            />
          )}

          {orders && orders.length > 0 && (
            <>
              <div className="order-toolbar">
                <div className="order-toolbar-filters" role="group" aria-label="Filter by status">
                  {ORDER_STATUS_FILTERS.map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className="order-toolbar-chip"
                      aria-pressed={filter === key}
                      onClick={() => setFilter(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="order-toolbar-controls">
                  <label className="order-toolbar-search">
                    <Search size={15} aria-hidden="true" />
                    <input
                      type="search"
                      placeholder="Search order ID"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      aria-label="Search by order ID"
                    />
                  </label>
                  <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort orders">
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                  </select>
                </div>
              </div>

              {filtered.length === 0 ? (
                <EmptyState
                  icon={<Search size={24} aria-hidden="true" />}
                  title="No orders match this filter"
                  text="Try a different status or clear your search."
                  action={
                    <button className="button secondary" type="button" onClick={resetFilters}>
                      Reset filters
                    </button>
                  }
                />
              ) : (
                <div className="order-list">
                  {filtered.map((order) => (
                    <OrderCard key={order.orderId} order={order} products={products} onUpdated={handleOrderUpdated} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
