// Read-only counterpart to the admin's sectionLinks.js encoding — parses a
// Section item's stored link (e.g. "/shop?tag=new" or "/shop?products=id1,id2")
// back into what the homepage needs to render it.
const supportedPath = /^\/(?:shop|collections)\/?(?:[?#]|$)/

export function parseSectionLink(link) {
  if (!link) return { linkTo: '/shop', tag: null, productIds: [] }
  const url = new URL(link, 'https://storefront.invalid')
  const productIds = supportedPath.test(link) && url.searchParams.has('products')
    ? [...new Set(url.searchParams.get('products').split(',').map((id) => id.trim()).filter(Boolean))]
    : []
  const tag = url.searchParams.get('tag')
  url.searchParams.delete('products')
  return { linkTo: url.pathname + url.search + url.hash, tag, productIds }
}
