import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    if (process.env.DYANE_DEPLOYMENT_ENV === 'preview' || ['deploy-preview', 'branch-deploy'].includes(process.env.CONTEXT || '')) {
        return { rules: { userAgent: '*', disallow: '/' } }
    }
    return {
        rules: [
            { userAgent: 'GPTBot', disallow: '/' },
            {
                userAgent: '*',
                allow: '/',
                disallow: ['/api/'],
            },
            {
                userAgent: 'Googlebot-Image',
                allow: '/',
                disallow: ['/api/'],
            },
            {
                userAgent: ['Googlebot', 'Bingbot', 'OAI-SearchBot'],
                allow: '/',
                disallow: ['/api/'],
            },
        ],
        sitemap: 'https://www.dyaneparis.com/sitemap.xml',
        host: 'www.dyaneparis.com',
    }
}
