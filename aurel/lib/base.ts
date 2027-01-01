/** Where the site's own files live. Empty on its own domain, a folder when it is shown inside another site. */
export const BASE = process.env.NEXT_PUBLIC_BASE ?? '';
/** True in the copy shown as a Tevanza template: the enquiry form says plainly that nothing is sent. */
export const CONCEPT = process.env.NEXT_PUBLIC_CONCEPT === '1';
