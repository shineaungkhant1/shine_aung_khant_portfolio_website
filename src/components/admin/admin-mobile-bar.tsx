"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { logout } from "@/app/admin/actions";
import { SubmitButton } from "@/components/admin/submit-button";
import { OrbitPortrait } from "@/components/orbit-portrait";
import { ThemeToggle } from "@/components/theme-toggle";

export function AdminMobileBar({ links }: { links: { href: string; label: string }[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const main = document.querySelector("main");
    if (open) {
      setMounted(true);
      const frame = window.requestAnimationFrame(() => setShown(true));
      document.body.style.overflow = "hidden";
      main?.setAttribute("inert", "");
      return () => {
        window.cancelAnimationFrame(frame);
        document.body.style.overflow = "";
        main?.removeAttribute("inert");
      };
    }

    setShown(false);
    document.body.style.overflow = "";
    main?.removeAttribute("inert");
    const timer = window.setTimeout(() => setMounted(false), 220);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="admin-mobile-bar sticky top-0 z-40 border-b border-line/80 bg-paper/90 pt-[env(safe-area-inset-top)] backdrop-blur-md md:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="admin-orbit shrink-0">
              <OrbitPortrait size="mark" alt="" />
            </span>
            <p className="truncate font-serif text-base tracking-tight">Admin</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              className="inline-flex h-11 items-center px-2 text-sm text-ink"
              aria-expanded={open}
              aria-controls="admin-mobile-nav"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>
      {mounted
        ? createPortal(
            <div
              className={`mobile-nav fixed inset-x-0 top-[calc(4rem+env(safe-area-inset-top))] bottom-0 z-30 overflow-y-auto bg-paper/95 backdrop-blur-md transition duration-200 md:hidden ${
                shown ? "is-in opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <nav id="admin-mobile-nav" className="px-5 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]" aria-label="Admin">
                <ul className="grid gap-1 text-2xl">
                  {links.map((link) => {
                    const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className={`flex min-h-12 items-center border-b border-line ${active ? "text-ink" : "text-muted"}`}
                          aria-current={active ? "page" : undefined}
                          onClick={() => {
                            window.setTimeout(() => setOpen(false), 0);
                          }}
                        >
                          {link.label}
                        </Link>
                      </li>
                    );
                  })}
                  <li>
                    <Link
                      href="/"
                      className="flex min-h-12 items-center border-b border-line text-muted"
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => {
                        window.setTimeout(() => setOpen(false), 0);
                      }}
                    >
                      View site
                    </Link>
                  </li>
                  <li>
                    <form action={logout}>
                      <SubmitButton
                        className="flex min-h-12 w-full items-center text-left text-muted"
                        pendingLabel="Signing out…"
                      >
                        Log out
                      </SubmitButton>
                    </form>
                  </li>
                </ul>
              </nav>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
