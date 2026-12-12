"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AREAS } from "@/lib/areas";
import { trackContactAction } from "@/lib/contactTracking";
import { detectSmsPlatform, smsHref, SMS_DRAFTS } from "@/lib/smsLink";
import { PHONE_DISPLAY, PHONE_TEL } from "@/lib/siteCopy";

const buyLinks = [
  { href: "/buying", label: "Buying a home" },
  { href: "/incentives", label: "Home buyer incentives" },
  { href: "/find-programs", label: "Find programs you may qualify for" },
];

function itemClass(active: boolean) {
  return [
    "block rounded-lg px-3 py-2 text-sm font-semibold",
    active ? "bg-white/10 text-white" : "text-white/80 hover:bg-white/10 hover:text-white",
  ].join(" ");
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const draft = SMS_DRAFTS.general;
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b0f14]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2">
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 lg:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">Menu</span>
          <span aria-hidden="true" className="text-lg leading-none">{open ? "×" : "☰"}</span>
        </button>
        <Link href="/" className="flex min-w-0 items-center gap-2" onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/homefront-badge.png?v=101" alt="" className="h-9 w-9 object-contain" />
          <span className="hidden text-sm font-bold sm:inline">HomeFront</span>
        </Link>
        <nav aria-label="Primary" className="mx-3 hidden items-center gap-1 lg:flex">
          <Link className={itemClass(pathname === "/sell")} href="/sell">Sell</Link>
          <details className="relative">
            <summary className={`${itemClass(pathname.startsWith("/buying") || pathname.startsWith("/incentives") || pathname.startsWith("/find-programs"))} cursor-pointer list-none`}>
              Buy
            </summary>
            <div className="absolute left-0 z-50 mt-1 w-72 rounded-xl border border-white/15 bg-[#121820] p-2 shadow-xl">
              {buyLinks.map((link) => (
                <Link key={link.href} href={link.href} className={itemClass(pathname === link.href)}>{link.label}</Link>
              ))}
            </div>
          </details>
          <Link className={itemClass(pathname.startsWith("/military-va"))} href="/military-va">Military & VA</Link>
          <details className="relative">
            <summary className={`${itemClass(pathname.startsWith("/areas") || pathname.startsWith("/real-estate"))} cursor-pointer list-none`}>
              Areas
            </summary>
            <div className="absolute left-0 z-50 mt-1 w-56 rounded-xl border border-white/15 bg-[#121820] p-2 shadow-xl">
              <Link href="/areas" className={itemClass(pathname === "/areas")}>All areas</Link>
              {AREAS.map((area) => (
                <Link key={area.slug} href={area.path} className={itemClass(pathname === area.path)}>{area.name}</Link>
              ))}
            </div>
          </details>
          <Link className={itemClass(pathname.startsWith("/contractor-eyes"))} href="/contractor-eyes">Contractor Eyes</Link>
          <Link className={itemClass(pathname === "/about")} href="/about">About</Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <a
            href={PHONE_TEL}
            className="text-sm font-bold text-amber-200 lg:hidden"
            onClick={() => trackContactAction("call")}
          >
            {PHONE_DISPLAY}
          </a>
          <a
            href={smsHref(draft)}
            className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-lg border border-white/30 px-3 text-sm font-bold"
            onClick={(event) => {
              event.currentTarget.href = smsHref(draft, detectSmsPlatform());
              trackContactAction("sms");
            }}
          >
            Text
          </a>
          <a
            href={PHONE_TEL}
            className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-lg bg-[#c32948] px-3 text-sm font-bold"
            onClick={() => trackContactAction("call")}
          >
            <span className="lg:hidden">Call</span>
            <span className="hidden lg:inline">Call {PHONE_DISPLAY}</span>
          </a>
        </div>
      </div>
      {open ? (
        <nav aria-label="Mobile" className="space-y-1 border-t border-white/10 px-3 py-3 lg:hidden">
          <Link href="/sell" className={itemClass(pathname === "/sell")} onClick={close}>Sell</Link>
          <p className="px-3 pt-2 text-xs font-semibold uppercase tracking-wide text-white/50">Buy</p>
          {buyLinks.map((link) => (
            <Link key={link.href} href={link.href} className={itemClass(pathname === link.href)} onClick={close}>{link.label}</Link>
          ))}
          <Link href="/military-va" className={itemClass(pathname.startsWith("/military-va"))} onClick={close}>Military & VA</Link>
          <p className="px-3 pt-2 text-xs font-semibold uppercase tracking-wide text-white/50">Areas</p>
          <Link href="/areas" className={itemClass(pathname === "/areas")} onClick={close}>All areas</Link>
          {AREAS.map((area) => (
            <Link key={area.slug} href={area.path} className={itemClass(pathname === area.path)} onClick={close}>{area.name}</Link>
          ))}
          <Link href="/contractor-eyes" className={itemClass(pathname.startsWith("/contractor-eyes"))} onClick={close}>Contractor Eyes</Link>
          <Link href="/about" className={itemClass(pathname === "/about")} onClick={close}>About</Link>
        </nav>
      ) : null}
    </header>
  );
}
