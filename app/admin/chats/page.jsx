import { redirect } from 'next/navigation';

export default function LegacyAdminChatsRedirect() {
    redirect('/admin');
}
