import { BASE } from './base';
/** Picture sizes for the copy shown as a Tevanza template, which has no server to resize them. scripts/template.mjs makes the small ones. */
export default function loader({ src, width }: { src: string; width: number }) { return `${BASE}${width <= 828 ? src.replace('/img/', '/img/s/') : src}`; }
