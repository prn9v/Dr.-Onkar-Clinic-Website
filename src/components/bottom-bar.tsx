"use client";

import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";

interface Props {
  phone: string;
  whatsappUrl: string;
  labels: { region: string; call: string; whatsapp: string; book: string };
}

/** True while an on-screen keyboard covers a large part of the page. */
function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => {
      const typing = document.activeElement?.matches("input, textarea, select") ?? false;
      setOpen(typing && window.innerHeight - viewport.height * viewport.scale > 150);
    };
    viewport.addEventListener("resize", update);
    return () => viewport.removeEventListener("resize", update);
  }, []);
  return open;
}

export function BottomBar({ phone, whatsappUrl, labels }: Props) {
  const pathname = usePathname();
  const keyboardOpen = useKeyboardOpen();
  if (keyboardOpen || pathname === "/book" || pathname.startsWith("/booking/")) return null;
  const item = "flex min-h-14 flex-col items-center justify-center rounded-control text-small font-medium leading-tight [&_svg]:mb-1 [&_svg]:size-5";
  return (
    <>
      {/* Keeps the end of the page clear of the fixed bar. */}
      <div aria-hidden className="h-[calc(73px+env(safe-area-inset-bottom))] bg-neem lg:hidden" />
      <nav aria-label={labels.region} className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-rice px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] lg:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-[1fr_1fr_1.4fr] gap-2">
          <li><a href={`tel:${phone}`} className={`${item} text-tulsi-dark hover:bg-sage`}><Phone aria-hidden />{labels.call}</a></li>
          <li><a href={whatsappUrl} className={`${item} text-tulsi-dark hover:bg-sage`}><MessageCircle aria-hidden />{labels.whatsapp}</a></li>
          <li><Link href="/book" className={`${item} bg-tulsi text-white hover:bg-tulsi-dark`}><CalendarCheck aria-hidden />{labels.book}</Link></li>
        </ul>
      </nav>
    </>
  );
}
