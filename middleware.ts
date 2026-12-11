import { type NextRequest, NextResponse } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { routing } from '@/i18n/routing'
import { isProductionDeployment } from '@/lib/deployment'
import legacyRedirects from '@/config/seoRedirects.json'
import { previewAccess } from '@/lib/previewAccess'

const intlMiddleware = createMiddleware(routing)

const publicRootAssets = new Set([
    '/10.webp',
    '/CREATION_2.webp',
    '/LogoDYANE_blanc.png',
    '/apple-icon.png',
    '/dyane-no1.webp',
    '/dyane-no2.webp',
    '/dyane-paris-cocktails-porcelaine.webp',
    '/dyane-paris-collection-oeuvres.webp',
    '/dyane-teo.webp',
    '/favicon-48x48.png',
    '/favicon.ico',
    '/icon-192.png',
    '/icon.png',
    '/logo.png',
    '/robots.txt',
    '/site.webmanifest',
    '/sitemap.xml',
])

const publicAssetPrefixes = [
    '/collection-2026/',
    '/contact/',
    '/editorial/',
    '/home/',
    '/images/',
    '/journal/',
    '/models/',
    '/previews/',
    '/press/',
]

function isPublicAsset(pathname: string) {
    return publicRootAssets.has(pathname)
        || publicAssetPrefixes.some((prefix) => pathname.startsWith(prefix))
}

export default function middleware(request: NextRequest) {
    // The signed Stripe webhook is the only preview endpoint outside Basic auth.
    // Its existing handler still verifies the signature and test payment mode.
    const webhook = request.method === 'POST' && request.nextUrl.pathname === '/api/stripe/webhook'
    const access = webhook ? 'allowed' : previewAccess(request.headers)
    if (access !== 'allowed') {
        return new NextResponse(access === 'unconfigured' ? 'Preview protection unavailable.' : 'Private Dyane preview.', {
            status: access === 'unconfigured' ? 503 : 401,
            headers: { 'WWW-Authenticate': 'Basic realm="Dyane preview", charset="UTF-8"',
                'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow, noarchive' },
        })
    }
    const url = request.nextUrl.clone()
    const internalLocale = request.headers.get('x-next-intl-locale')
    const host = (request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '')
        .split(':')[0]
        .toLowerCase()
    const protocol = request.headers.get('x-forwarded-proto') ?? url.protocol.replace(':', '')
    const isNetlifyPreview = host.endsWith('.netlify.app')
    const isProductionHost = host === 'dyaneparis.com' || host === 'www.dyaneparis.com'
    let shouldRedirect = false

    if (isProductionHost && (host !== 'www.dyaneparis.com' || protocol !== 'https')) {
        url.protocol = 'https:'
        url.hostname = 'www.dyaneparis.com'
        url.port = ''
        shouldRedirect = true
    }

    if (/^\/fr(?:\/|$)/.test(url.pathname) && internalLocale !== 'fr') {
        url.pathname = url.pathname.replace(/^\/fr(?=\/|$)/, '') || '/'
        shouldRedirect = true
    }

    // Some hosting adapters rewrite prefix-free French routes before applying
    // next.config redirects. Handle exact historical URLs at the edge as well,
    // using the same registry. Wildcard fallbacks stay in next.config.
    const legacy = legacyRedirects.find(rule => rule.source === url.pathname)
    if (legacy) {
        const destination = new URL(legacy.destination, url)
        destination.search = url.search
        const status = legacy.statusCode ?? (legacy.permanent ? 308 : 307)
        return NextResponse.redirect(destination, status)
    }

    if (shouldRedirect) {
        return NextResponse.redirect(url, 308)
    }

    const testPayment = /^\/(en\/|fr\/)?paiement-test\/?$/.exec(url.pathname)
    if (testPayment && (isProductionHost || isNetlifyPreview || isProductionDeployment())) {
        url.pathname = testPayment[1] === 'en/' ? '/en/contact' : '/contact'
        url.search = ''
        return NextResponse.redirect(url, 307)
    }

    // Keep the locale header that next-intl sets during its internal rewrite.
    const isInternalFrenchRoute = /^\/fr(?:\/|$)/.test(url.pathname) && internalLocale === 'fr'
    const response = isPublicAsset(url.pathname) || isInternalFrenchRoute || url.pathname.startsWith('/api/')
        ? NextResponse.next()
        : intlMiddleware(request)

    if (isNetlifyPreview || process.env.DYANE_DEPLOYMENT_ENV === 'preview') {
        response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
        response.headers.set('Cache-Control', 'private, no-store')
        response.headers.append('Vary', 'Authorization')
    }
    return response
}

export const config = {
    matcher: ['/((?!_next|_vercel).*)']
}
