import '../../src/index.css'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '../../src/components/ThemeProvider/ThemeProvider'
import { BrandLogo } from '../../src/components/BrandLogo/BrandLogo'
import { Button } from '../../src/components/Button/Button'
import { Dialog } from '../../src/components/Dialog/Dialog'
import { createBrand, softBrand } from '../../src/foundations/brands'

// Image logos choose their asset from the boundary's mode.
const assetBrand = createBrand({ id: 'asset-brand', name: 'Asset brand', extends: softBrand,
  logo: { type: 'image', light: '/brand-test-light.svg', dark: '/brand-test-dark.svg', label: 'Asset brand' } })
const brand = createBrand({ id: 'consumer', name: 'Consumer', extends: softBrand,
  tokens: { '--bbb-duration-fast': 'var(--bbb-duration-spin)' } })
createRoot(document.getElementById('root')!).render(<>
  <ThemeProvider brand={brand} mode="system" tokens={{ '--bbb-button-radius': 'var(--bbb-radius-full)' }} data-testid="parent">
    <BrandLogo />
    <ThemeProvider mode="light" data-testid="light-child">
      <Button>Inherited shape</Button>
      <Dialog title="Nested dialog" trigger={<Button>Open nested dialog</Button>}><BrandLogo /></Dialog>
    </ThemeProvider>
    <ThemeProvider brand="bbb" data-testid="other-brand"><Button>Independent shape</Button></ThemeProvider>
  </ThemeProvider>
  <ThemeProvider brand={assetBrand} mode="light" data-testid="asset-light"><BrandLogo /></ThemeProvider>
  <ThemeProvider brand={assetBrand} mode="dark" data-testid="asset-dark"><BrandLogo /></ThemeProvider>
  </>,
)
