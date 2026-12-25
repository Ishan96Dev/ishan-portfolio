const BASE_URL = 'https://ishan-portfolio-blond.vercel.app';

export default function sitemap() {
    const now = new Date();
    const routes = [
        { path: '', priority: 1.0, changeFrequency: 'weekly' },
        { path: '/privacy-policy', priority: 0.6, changeFrequency: 'monthly' },
        { path: '/terms', priority: 0.6, changeFrequency: 'monthly' },
        { path: '/disclaimer', priority: 0.5, changeFrequency: 'monthly' },
        { path: '/accessibility-statement', priority: 0.7, changeFrequency: 'monthly' },
        { path: '/security-policy', priority: 0.6, changeFrequency: 'monthly' },
        { path: '/sitemap', priority: 0.5, changeFrequency: 'monthly' },
    ];

    return routes.map((r) => ({
        url: `${BASE_URL}${r.path}`,
        lastModified: now,
        changeFrequency: r.changeFrequency,
        priority: r.priority,
    }));
}
