"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

// The homepage is its own static page, so links to it load it in full.
const linkFor = (href) => (href === "/" ? "a" : Link);

const NAV_LINKS = [
  { href: "/", label: "Home", key: "home" },
  { href: "/about", label: "About", key: "about" },
];

function routeKeyForPath(pathname) {
  if (pathname === "/about") return "about";
  if (pathname === "/contact") return "contact";
  return "home";
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const activeKey = routeKeyForPath(pathname);

  function scrollToTop() {
    if (typeof window !== "undefined" && window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 1 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleNavClick(e, href) {
    setOpen(false);
    if (pathname === href) {
      e.preventDefault();
      scrollToTop();
    }
  }

  return (
    <header className="fixed top-0 z-50 flex w-full items-center justify-between bg-bar px-[22px] py-3 md:px-[6vw]">
      <a href="/"
        className="font-display text-lg text-ink"
      >
        Edu Nitre
      </a>

      <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => {
            const Item = linkFor(link.href);
            return (
            <Item
              key={link.href}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              aria-current={activeKey === link.key ? "true" : undefined}
              className="py-2 font-semibold text-ink decoration-2 underline-offset-8 hover:underline aria-[current]:underline"
            >
              {link.label}
            </Item>
            );
          })}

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
            {NAV_LINKS.map((link) => {
              const Item = linkFor(link.href);
              return (
              <li key={link.href}>
                <Item
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="block py-3 font-semibold text-ink"
                >
                  {link.label}
                </Item>
              </li>
              );
            })}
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
