// Used by both Vite and the static HTML, sitemap and robots generators.
export function siteDeployment(env = process.env) {
  if (env.NAMORI_DEPLOY_TARGET !== 'cloudflare') {
    return {
      siteUrl: 'https://xiex16070-jpg.github.io/namoridane/',
      base: '/namoridane/',
      outDir: 'dist',
    }
  }

  const origin = env.NAMORI_SITE_ORIGIN?.trim()
  if (env.CF_PAGES && !origin) {
    throw new Error('Set NAMORI_SITE_ORIGIN to the production HTTPS origin in the Pages build settings.')
  }
  const url = new URL(origin || 'http://127.0.0.1:8788')
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  const validProtocol = url.protocol === 'https:' || (!env.CF_PAGES && loopback && url.protocol === 'http:')
  if (!validProtocol || url.pathname !== '/' || url.search || url.hash || url.username || url.password || (env.CF_PAGES && loopback)) {
    throw new Error('NAMORI_SITE_ORIGIN must be a root HTTPS origin. Local previews also accept an HTTP loopback origin.')
  }
  return { siteUrl: url.href, base: '/', outDir: 'dist-cloudflare' }
}
