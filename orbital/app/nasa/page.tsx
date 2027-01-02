import type { Metadata } from 'next'; import OrgPage from '@/components/sections/OrgPage';
export const metadata: Metadata = { title: 'NASA and the Webb telescope', description: 'The James Webb Space Telescope in interactive 3D, from its gold mirror to its sunshield and discoveries.' };
export default function Page() { return <OrgPage id="nasa" />; }
