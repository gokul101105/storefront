import { useEffect, useState } from 'react'
import { getMenuLinks } from '../services/contentService'

export function useMenuLinks() {
  const [links, setLinks] = useState([])

  useEffect(() => {
    let current = true
    getMenuLinks()
      .then((items) => {
        if (current) setLinks(items)
      })
      .catch(() => {
        if (current) setLinks([])
      })
    return () => {
      current = false
    }
  }, [])

  return links
}
