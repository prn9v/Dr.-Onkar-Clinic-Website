"use client";

import { MapPin } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";

interface Props { src: string; labels: { show: string; note: string; title: string } }

/** Nothing is requested from Google until the visitor asks for the map. */
export function ClinicMap({ src, labels }: Props) {
  const [shown, setShown] = useState(false);
  return (
    <div className="flex h-80 flex-col items-center justify-center overflow-hidden rounded-card border border-line bg-sage text-center lg:h-full lg:min-h-96">
      {shown ? (
        <iframe src={src} title={labels.title} className="size-full border-0" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      ) : (
        <>
          <Button variant="outline" className="bg-rice" onClick={() => setShown(true)}><MapPin aria-hidden />{labels.show}</Button>
          <p className="mt-3 px-5 text-small text-muted">{labels.note}</p>
        </>
      )}
    </div>
  );
}
