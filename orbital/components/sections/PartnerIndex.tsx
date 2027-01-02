import Link from 'next/link'; import Icon from '@/components/site/Icon'; import { ORGS, ORG_LIST } from '@/lib/orgs';
/** The four organizations as one list, each row leading to its page. */
export default function PartnerIndex() { return <ol className="pindex">{ORG_LIST.map((id) => <li key={id} data-org={id}><Link href={`/${id}`}><b>{ORGS[id].name}</b><span>{ORGS[id].line}</span><Icon n="arrow" /></Link></li>)}</ol>; }
