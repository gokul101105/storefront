export const MAX_ARTWORK_SIZE = 5 * 1024 * 1024
export const ACCEPTED_ARTWORK_TYPES = ['image/png', 'image/jpeg']
export const MAX_FILES_PER_SIDE = 5
export const MAX_SIDES = 6

export function validateArtworkFile(file) {
  if (!ACCEPTED_ARTWORK_TYPES.includes(file.type)) return 'Upload a PNG or JPG file.'
  if (file.size > MAX_ARTWORK_SIZE) return 'The file must be under 5 MB.'
  return null
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
