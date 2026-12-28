"use client";

import { Menu, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { Link } from "@/i18n/navigation";

interface Props {
  labels: { title: string; open: string; close: string };
  links: { href: string; label: string }[];
}

export function MobileMenu({ labels, links }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger aria-label={labels.open} className="flex size-12 items-center justify-center rounded-control text-neem hover:bg-sage xl:hidden">
        <Menu aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-neem/50" />
        <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 right-0 z-50 w-[min(20rem,88vw)] overflow-y-auto bg-rice p-5">
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-h3">{labels.title}</Dialog.Title>
            <Dialog.Close aria-label={labels.close} className="flex size-12 items-center justify-center rounded-control hover:bg-sage">
              <X aria-hidden />
            </Dialog.Close>
          </div>
          <ul className="mt-4 border-t border-line">
            {links.map((link) => (
              <li key={link.href} className="border-b border-line">
                <Link href={link.href} onClick={() => setOpen(false)} className="flex min-h-14 items-center hover:text-tulsi">{link.label}</Link>
              </li>
            ))}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
