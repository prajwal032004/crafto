import { ViewTransition } from 'react';
/** Remounts on navigation, so the page transition runs then and never when something inside a page finishes loading. */
export default function Template({ children }: { children: React.ReactNode }) { return <ViewTransition enter="page" exit="page" default="none"><div>{children}</div></ViewTransition>; }
