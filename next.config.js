/** @type {import('next').NextConfig} */

const isDev = process.env.NODE_ENV === 'development';

// Hardened OWASP / VAPT / GIGW 3.0 security headers applied to all routes
const securityHeaders = [
    // Prevent clickjacking — only allow framing from same origin
    {
        key: 'X-Frame-Options',
        value: 'SAMEORIGIN',
    },
    // Disable MIME-type sniffing
    {
        key: 'X-Content-Type-Options',
        value: 'nosniff',
    },
    // Control referrer information sent to third parties
    {
        key: 'Referrer-Policy',
        value: 'strict-origin-when-cross-origin',
    },
    // Restrict browser features while allowing same-origin microphone for chatbot voice dictation
    {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(self), geolocation=(), payment=(), usb=(), browsing-topics=()',
    },
    // Force HTTPS for 2 years, include sub-domains & preload
    {
        key: 'Strict-Transport-Security',
        value: 'max-age=63072000; includeSubDomains; preload',
    },
    // Cross-Origin isolation & resource hardening
    {
        key: 'Cross-Origin-Opener-Policy',
        value: 'same-origin',
    },
    {
        key: 'Cross-Origin-Resource-Policy',
        value: 'same-origin',
    },
    {
        key: 'X-DNS-Prefetch-Control',
        value: 'on',
    },
    {
        key: 'X-Permitted-Cross-Domain-Policies',
        value: 'none',
    },
    // Belt-and-suspenders legacy XSS filter header
    {
        key: 'X-XSS-Protection',
        value: '1; mode=block',
    },
    // Content Security Policy — strict self + Vercel analytics + GitHub APIs
    {
        key: 'Content-Security-Policy',
        value: [
            "default-src 'self'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'self'",
            `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://va.vercel-scripts.com https://vercel.live`,
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: blob:",
            "font-src 'self' data:",
            "connect-src 'self' https://api.github.com https://github-contributions-api.jogruber.de https://vitals.vercel-insights.com https://va.vercel-scripts.com",
            "worker-src 'none'",
            "object-src 'none'",
            "frame-src https://maps.google.com https://www.google.com",
            'upgrade-insecure-requests',
        ].join('; '),
    },
];

const nextConfig = {
    // Eliminate X-Powered-By header fingerprinting (VAPT / OWASP best practice)
    poweredByHeader: false,
    images: {
        formats: ['image/webp', 'image/avif'],
        minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
        deviceSizes: [640, 750, 828, 1080, 1200, 1920],
        imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    },
    compress: true,
    async headers() {
        return [
            {
                source: '/(.*)',
                headers: securityHeaders,
            },
        ];
    },
};

export default nextConfig;
