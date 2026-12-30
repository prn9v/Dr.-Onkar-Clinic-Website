import { Camera } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { getPatientVideos } from "@/lib/content";
import { cn } from "@/lib/utils";

const ROOMS = ["panchakarma", "reception", "consulting"] as const;

/** Photos come from public/images/clinic, see the README there. */
export async function InsideClinic() {
  const t = await getTranslations("inside");
  const files = (process.env.CLINIC_PHOTOS ?? "").split(",");
  const photos = ROOMS.map((room) => files.find((name) => name.startsWith(`${room}.`)));
  return (
    <section aria-labelledby="inside-title" className="container-page pb-16 lg:pb-28">
      <h2 id="inside-title">{t("title")}</h2>
      {photos.includes(undefined) && <p className="mt-3 text-muted">{t("text")}</p>}
      <ul className="mt-8 grid gap-3 sm:grid-cols-[1.6fr_1fr] sm:grid-rows-2 lg:gap-5">
        {ROOMS.map((room, i) => photos[i] ? (
          <li key={room} className={cn(i === 0 && "sm:row-span-2")}>
            <figure className="flex h-full flex-col">
              <div className="relative min-h-56 flex-1 overflow-hidden rounded-card border border-line bg-sage">
                <Image src={`/images/clinic/${photos[i]}`} alt={t(room)} fill sizes={i === 0 ? "(min-width: 640px) 60vw, 100vw" : "(min-width: 640px) 38vw, 100vw"} className="object-cover" />
              </div>
              <figcaption className="mt-2 text-base text-muted" aria-hidden>{t(room)}</figcaption>
            </figure>
          </li>
        ) : (
          <li key={room} className={cn("flex min-h-44 flex-col items-center justify-center gap-2 rounded-card border border-line bg-sage p-6 text-center text-muted lg:min-h-56", i === 0 && "sm:row-span-2")}>
            <Camera aria-hidden className="text-tulsi" />
            {t("needed", { room: t(room) })}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Renders nothing in production until a video has consent on file and its content has been reviewed. */
export async function PatientVideos() {
  const [t, videos] = await Promise.all([getTranslations("videos"), getPatientVideos()]);
  if (videos.length === 0) return null;
  return (
    <section aria-labelledby="videos-title" className="section-space border-t border-line">
      <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div>
          <h2 id="videos-title">{t("title")}</h2>
          <p className="mt-4 text-muted">{t("note")}</p>
        </div>
        <ul className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2">
          {videos.map((video, i) => (
            <li key={video.slug}>
              <video controls playsInline preload="none" poster={video.poster} aria-label={t("label", { number: i + 1 })} className="aspect-[478/850] w-full rounded-card border border-line bg-neem object-cover">
                <source src={video.src} type="video/mp4" />
              </video>
              {!video.cleared && <p className="mt-2 text-small text-brick">{t("preview")}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
