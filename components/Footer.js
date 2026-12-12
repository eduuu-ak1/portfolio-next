import Link from "next/link";

const PAGES = [
  ["Home", "/"],
  ["About", "/about"],
  ["Send a message", "/contact"],
];

const ELSEWHERE = [
  ["Email", "mailto:edunitre24@gmail.com"],
  ["Resume", "/resume.pdf"],
  ["LinkedIn", "https://www.linkedin.com/in/edu-demayo-nitre-314478360/"],
  ["GitHub", "https://github.com/eduuu-ak1"],
];

export default function Footer() {
  return (
    <footer className="relative bg-bg-alt px-[22px] py-14 md:px-[6vw]">
      <div className="flex flex-col gap-10 md:flex-row md:justify-between">
        <div className="max-w-sm">
          <p className="font-display text-xl text-ink">Edu Nitre</p>
          <p className="mt-3 text-ink-soft">AI Specialist. I build AI automations, games and animation.</p>
        </div>

        <div className="flex gap-16">
          <ul>
            {PAGES.map(([label, href]) => (
              <li key={href}>
                {href === "/" ? (
                  // The homepage is its own static page, so it needs a full load.
                  <a href="/" className="block py-1.5 text-ink-soft underline-offset-4 hover:text-ink hover:underline">
                    {label}
                  </a>
                ) : (
                  <Link href={href} className="block py-1.5 text-ink-soft underline-offset-4 hover:text-ink hover:underline">
                    {label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <ul>
            {ELSEWHERE.map(([label, href]) => (
              <li key={href}>
                <a
                  href={href}
                  {...(href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                  className="block py-1.5 text-ink-soft underline-offset-4 hover:text-ink hover:underline"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-12 text-sm text-ink-soft">&copy; 2026 Edu Nitre. Built from scratch.</p>
    </footer>
  );
}
