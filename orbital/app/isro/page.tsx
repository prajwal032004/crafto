import type { Metadata } from 'next'; import OrgPage from '@/components/sections/OrgPage';
export const metadata: Metadata = { title: 'ISRO and the PSLV', description: 'India’s space agency, its four-stage PSLV rocket in interactive 3D, and verified milestones.' };
export default function Page() { return <OrgPage id="isro" />; }
