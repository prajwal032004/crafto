import type { Metadata } from 'next'; import OrgPage from '@/components/sections/OrgPage';
export const metadata: Metadata = { title: 'SpaceX and Falcon 9', description: 'Falcon 9 in interactive 3D, its Merlin engines, and how its first stage lands and flies again.' };
export default function Page() { return <OrgPage id="spacex" />; }
