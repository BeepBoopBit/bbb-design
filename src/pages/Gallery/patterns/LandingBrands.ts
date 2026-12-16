import { bbbBrand, createBrand } from '../../../foundations/brands'

// Fictional names only. Colors, type, shape, and control behavior stay with BBB.
export const patchboardBrand = createBrand({
  id: 'patchboard', name: 'Patchboard', extends: bbbBrand,
  logo: { type: 'wordmark', text: 'patchboard', suffix: '.', label: 'Patchboard' },
})

export const illustratorBrand = createBrand({
  id: 'ira-vale', name: 'Ira Vale', extends: bbbBrand,
  logo: { type: 'wordmark', text: 'ira vale', suffix: '.', label: 'Ira Vale' },
})
