"use client";

import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";

// Kept here because an error page cannot wait for server translations.
const TEXT = {
  mr: { title: "काहीतरी अडचण आली", text: "कृपया पुन्हा प्रयत्न करा. तरीही अडचण आल्यास क्लिनिकला कॉल करा.", retry: "पुन्हा प्रयत्न करा" },
  hi: { title: "कुछ गड़बड़ हुई", text: "कृपया फिर से कोशिश करें। समस्या बनी रहे तो क्लिनिक को कॉल करें।", retry: "फिर से कोशिश करें" },
  en: { title: "Something went wrong", text: "Please try again. If it keeps happening, call the clinic.", retry: "Try again" },
};

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const text = TEXT[useLocale()];
  return (
    <section role="alert" className="container-page section-space min-h-[60vh]">
      <h1>{text.title}</h1>
      <p className="mt-5">{text.text}</p>
      <Button className="mt-8" onClick={reset}>{text.retry}</Button>
    </section>
  );
}
