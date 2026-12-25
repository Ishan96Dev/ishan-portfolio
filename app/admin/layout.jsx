export const metadata = {
    title: 'Admin & Analytics',
    description: 'Owner-only GA4 telemetry, AI token observability, and visitor inbox for Ishan Chakraborty.',
    icons: {
        icon: '/admin-icon.jpeg',
        shortcut: '/admin-icon.jpeg',
        apple: '/admin-icon.jpeg',
    },
    robots: {
        index: false,
        follow: false,
    },
};

export default function AdminLayout({ children }) {
    return children;
}
