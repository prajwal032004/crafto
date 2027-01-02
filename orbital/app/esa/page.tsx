import type { Metadata } from 'next'; import OrgPage from '@/components/sections/OrgPage';
export const metadata: Metadata = { title: 'ESA and Juice', description: 'ESA’s Jupiter Icy Moons Explorer in interactive 3D, its solar arrays, instruments and long route to Jupiter.' };
export default function Page() { return <OrgPage id="esa" />; }
