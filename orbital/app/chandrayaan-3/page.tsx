import type { Metadata } from 'next'; import Journey from '@/components/voyage/Journey'; import Story from '@/components/voyage/Story';
export const metadata: Metadata = { title: 'Chandrayaan-3', description: 'Fly the whole journey of Chandrayaan-3 in 3D, from Sriharikota to the landing near the Moon’s south, with ISRO’s own dates, orbits and heights.' };
export default function Page() { return (<><Journey /><Story /></>); }
