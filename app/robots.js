export default function robots() {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: ['/admin', '/admin/', '/api/'],
            },
        ],
        sitemap: 'https://ishan-portfolio-blond.vercel.app/sitemap.xml',
    };
}
