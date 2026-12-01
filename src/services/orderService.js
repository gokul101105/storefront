import seedOrders from '../data/orders.json'
import { readStorage, writeStorage } from '../lib/storage'

const KEY = 'dripp_orders'

function getLocalOrders() {
  return readStorage(KEY, [])
}

export function getOrders() {
  const local = getLocalOrders()
  const localIds = new Set(local.map((o) => o.orderId))
  const merged = [...local, ...seedOrders.filter((o) => !localIds.has(o.orderId))]
  return merged.sort((a, b) => new Date(b.placedAt) - new Date(a.placedAt))
}

export function getOrderById(orderId) {
  return getOrders().find((o) => o.orderId === orderId) ?? null
}

export function createOrder(order) {
  const orders = getLocalOrders()
  writeStorage(KEY, [order, ...orders])
  return order
}

export function updateOrderStatus(orderId, status) {
  const current = getOrderById(orderId)
  if (!current) return null

  const orders = getLocalOrders()
  const index = orders.findIndex((o) => o.orderId === orderId)
  const updated = { ...current, status }

  if (index === -1) {
    orders.push(updated)
  } else {
    orders[index] = updated
  }

  writeStorage(KEY, orders)
  return updated
}
