import seedUser from '../data/user.json'
import { readStorage, writeStorage } from '../lib/storage'

const KEY = 'dripp_user'

export function getUser() {
  return readStorage(KEY, seedUser)
}

export function saveUser(user) {
  writeStorage(KEY, user)
  return user
}

export function getAddresses() {
  return getUser().addresses
}

export function saveAddress(address) {
  const user = getUser()
  const addresses = address.isDefault
    ? user.addresses.map((a) => ({ ...a, isDefault: false }))
    : [...user.addresses]

  const existingIndex = addresses.findIndex((a) => a.id === address.id)
  if (existingIndex >= 0) {
    addresses[existingIndex] = address
  } else {
    addresses.push(address)
  }

  return saveUser({ ...user, addresses })
}
