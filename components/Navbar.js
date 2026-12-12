"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Home", key: "home" },
  { href: "/about", label: "About", key: "about" },
  { href: "/#projects", label: "Projects", key: "projects" },
  { href: "/#skills", label: "Skills", key: "skills" },
];

function routeKeyForPath(pathname) {
  if (pathname === "/about") return "about";
  if (pathname === "/contact") return "contact";
  return "home";
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [sectionKey, setSectionKey] = useState("home");
  const pathname = usePathname();
  const activeKey = pathname === "/" ? sectionKey : routeKeyForPath(pathname);

  // Track which homepage section is in view
  useEffect(() => {
    if (pathname !== "/") return undefined;

    const sectionKeys = ["hero", "projects", "skills"];
    const elements = sectionKeys
      .map((id) => ({ id, el: document.getElementById(id) }))
      .filter((s) => s.el);

    if (elements.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const key = entry.target.id === "hero" ? "home" : entry.target.id;
            setSectionKey(key);
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    elements.forEach(({ el }) => observer.observe(el));

    return () => observer.disconnect();
  }, [pathname]);

  function scrollToTop() {
    if (typeof window !== "undefined" && window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 1 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function scrollToHash(hash) {
    const target = document.querySelector(hash);
    if (!target) return;

    if (typeof window !== "undefined" && window.__lenis) {
      window.__lenis.scrollTo(target, { duration: 1.6 });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleNavClick(e, href) {
    const [path, hash] = href.split("#");
    const targetPath = path || "/";

    setOpen(false);

    if (hash) {
      // Anchor link (Projects / Skills)
      if (pathname === targetPath) {
        // Already on the homepage: scroll directly, never jump to top first
        e.preventDefault();
        scrollToHash(`#${hash}`);
      }
      // If on a different page, let Link navigate normally to "/#hash"
      return;
    }

    // Plain page link (Home / About)
    if (pathname === targetPath) {
      e.preventDefault();
      scrollToTop();
    }
    // Otherwise let Link navigate normally
  }

  return (
    <header className="fixed top-0 z-50 flex w-full items-center justify-between bg-bar px-[22px] py-3 md:px-[6vw]">
      <Link
        href="/"
        onClick={(e) => handleNavClick(e, "/")}
        className="font-display text-lg text-ink"
      >
        Edu Nitre
      </Link>

      <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              aria-current={activeKey === link.key ? "true" : undefined}
              className="py-2 font-semibold text-ink decoration-2 underline-offset-8 hover:underline aria-[current]:underline"
            >
              {link.label}
            </Link>
          ))}

        <Link
          href="/contact"
          onClick={(e) => handleNavClick(e, "/contact")}
          className="btn"
        >
          Send a message
        </Link>

        <ThemeToggle />
      </nav>

      <div className="flex items-center gap-2 md:hidden">
        <ThemeToggle />
        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="flex h-11 w-11 flex-col items-center justify-center gap-1.5"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="h-0.5 w-6 bg-ink" />
          <span className="h-0.5 w-6 bg-ink" />
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="absolute left-0 right-0 top-full bg-bar px-[22px] pb-5 md:hidden">
          <ul className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="block py-3 font-semibold text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/contact" onClick={(e) => handleNavClick(e, "/contact")} className="block py-3 font-semibold text-ink">
                Send a message
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
