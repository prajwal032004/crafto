import Image from 'next/image';
import { IMG, type Photo as P, type PhotoId } from '@/lib/images';
type Props = { id: PhotoId; sizes: string; className?: string; over?: boolean; clip?: boolean; drift?: number; caption?: string | false; eager?: boolean };
/** A photograph with its credit, always shown whole at its own proportions. `clip` reveals it on scroll, `drift` moves the whole picture slightly against the page. */
export default function Photo({ id, sizes, className = '', over, clip, drift, caption, eager }: Props) {
  const p: P = IMG[id], r = p.width / p.height;
  return (
    <figure className={`photo ${className}`} data-over={over || undefined} data-tall={r < 1 || undefined} style={{ '--r': r.toFixed(4) } as React.CSSProperties}>
      <div data-drift={drift}><div className="frame" data-clip={clip || undefined}>
        <Image src={p.src} width={p.width} height={p.height} alt={p.alt} sizes={sizes} placeholder="blur" blurDataURL={p.blur} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} />
      </div></div>
      {caption !== false && <figcaption><a href={p.page} target="_blank" rel="noreferrer">{caption ? caption + '. ' : ''}{p.credit}{/^CC|GODL/.test(p.licence) ? `, ${p.licence}` : ''}</a></figcaption>}
    </figure>
  );
}
