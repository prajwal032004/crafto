import { navigation, site } from "@/lib/config";
import { founders } from "@/lib/content";

export function Footer() {
  return (
    <footer data-tone="dark" className="bg-onyx text-white">
      <div className="shell">
        <div className="flex flex-col gap-4 py-8 md:flex-row md:items-center md:justify-between">
          <p className="meta text-white/75">
            {site.name}, {site.descriptor}
            <span className="mt-1 block">Co-founders {founders.people.map((p) => p.name).join(" and ")}</span>
          </p>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6">
              {navigation.map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="meta flex min-h-11 items-center text-white/75 transition-colors hover:text-white"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
