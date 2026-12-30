"use client";

import { MessageCircle } from "lucide-react";
import { useEffect } from "react";
import { Button } from "../ui/button";

/** Opens WhatsApp by itself straight after the form. The button stays for phones that block this, or for a second try. */
export function SendRequest({ link, label }: { link: string; label: string }) {
  useEffect(() => {
    if (window.location.hash !== "#send") return;
    // Without the mark, coming back to this page does not open WhatsApp again.
    window.history.replaceState(window.history.state, "", window.location.pathname);
    // The form was scrolled down. On the way back the patient should see this button.
    window.scrollTo({ top: 0, behavior: "instant" });
    window.location.assign(link);
  }, [link]);
  return <Button asChild className="w-full sm:w-auto"><a href={link}><MessageCircle aria-hidden />{label}</a></Button>;
}
