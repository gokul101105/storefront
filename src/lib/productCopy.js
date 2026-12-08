// Short, factual sentences derived from a product's real category — not
// invented specs. Shared by the fit accordion, highlights strip and FAQ so
// the wording stays consistent in every place it appears.
const FIT_BY_CATEGORY = {
  oversized: 'Relaxed, oversized fit for an easy, streetwear silhouette.',
  'regular-fit': 'Regular fit, true to size.',
  hoodies: 'Relaxed fit with dropped shoulders, true to size.',
  'football-jerseys': 'Athletic fit, true to size.',
  'graphic-tees': 'Regular fit, true to size.',
  polos: 'Regular fit, true to size.',
  sweatshirts: 'Relaxed fit, true to size.',
  'long-sleeves': 'Regular fit, true to size.',
  'tank-tops': 'Regular fit, true to size.',
  joggers: 'Relaxed fit through the leg, true to size.',
}

export function describeFit(category) {
  return FIT_BY_CATEGORY[category] ?? 'True to size — check the size chart for exact measurements.'
}
