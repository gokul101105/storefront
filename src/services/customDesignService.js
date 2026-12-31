const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

export async function submitCustomDesign(formData) {
  const response = await fetch(`${API_URL}/api/custom-requests`, {
    method: 'POST',
    body: formData,
  })
  if (response.ok) return response.json()
  const body = await response.json().catch(() => null)
  throw new Error(body?.message || 'Something went wrong. Please try again.')
}

export async function createCustomDesignDraft(formData) {
  const response = await fetch(`${API_URL}/api/custom-requests/drafts`, {
    method: 'POST',
    body: formData,
  })
  if (response.ok) {
    const draft = await response.json()
    return {
      ...draft,
      images: (draft.images ?? []).map((image) => ({
        ...image,
        url: image.url?.startsWith('/uploads/') ? API_URL + image.url : image.url,
      })),
      previewImages: (draft.previewImages ?? []).map((image) => ({
        ...image,
        url: image.url?.startsWith('/uploads/') ? API_URL + image.url : image.url,
      })),
    }
  }
  const body = await response.json().catch(() => null)
  throw Object.assign(new Error(body?.message || 'Something went wrong. Please try again.'), { fields: body?.fields })
}
