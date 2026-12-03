import { render } from 'preact'
import App from './App'
import { AdminAuthProvider } from './state/adminAuth'
import { StoreProvider } from './state/store'
import { I18nProvider } from './i18n'
import './styles.css'
import './styles-views.css'
import './styles-gentle.css'
import './styles-craft.css'

let mounted = false
function start() {
  if (mounted) return
  mounted = true
  const first = document.getElementById('first-edition')
  const focused = first?.contains(document.activeElement) && document.activeElement instanceof HTMLAnchorElement
    ? document.activeElement.pathname.replace(/\/$/, '') : undefined
  render(
    <I18nProvider>
      <AdminAuthProvider>
        <StoreProvider>
          <App />
        </StoreProvider>
      </AdminAuthProvider>
    </I18nProvider>,
    document.getElementById('root')!,
  )
  first?.remove()
  if (focused) {
    const link = Array.from(document.querySelectorAll<HTMLAnchorElement>('#root a[href]'))
      .find((a) => a.pathname.replace(/\/$/, '') === focused && a.getClientRects().length)
    link?.focus({ preventScroll: true })
  }
}

const editionStyle = document.querySelector<HTMLLinkElement>('#edition-style')
if (editionStyle && !editionStyle.sheet && !editionStyle.dataset.unavailable) {
  editionStyle.addEventListener('load', start, { once: true })
  editionStyle.addEventListener('error', start, { once: true })
} else start()
