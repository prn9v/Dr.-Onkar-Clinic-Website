"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

export interface NavItem { href: string; label: string }

function NavLink({ item, className }: { item: NavItem; className: string }) {
  const path = usePathname();
  const current = item.href === "/admin" ? path === "/admin" : path === item.href || path.startsWith(`${item.href}/`);
  return <Link href={item.href} aria-current={current ? "page" : undefined} className={cn("flex min-h-12 items-center rounded-control px-3 hover:bg-sage", current && "bg-sage font-bold text-neem", className)}>{item.label}</Link>;
}

export function SideNav({ items, label }: { items: NavItem[]; label: string }) {
  return <nav aria-label={label}><ul className="space-y-1">{items.map((item) => <li key={item.href}><NavLink item={item} className="" /></li>)}</ul></nav>;
}

/** The three daily screens and the full menu stay under the thumb on a phone. */
export function BottomNav({ items, label }: { items: NavItem[]; label: string }) {
  return (
    <nav aria-label={label} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-rice pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="grid grid-cols-4 gap-1 p-1">{items.map((item) => <li key={item.href}><NavLink item={item} className="min-h-14 justify-center px-1 text-center text-small leading-tight" /></li>)}</ul>
    </nav>
  );
}

// A full load, so that nothing private stays in the memory of a shared computer.
export const SignOutButton = ({ label }: { label: string }) => (
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  <button type="button" onClick={() => void signOut({ redirect: false }).then(() => window.location.assign("/admin/login"))} className="min-h-12 px-2 underline underline-offset-4">{label}</button>
);
