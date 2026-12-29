import { existsSync } from "node:fs";
import { join } from "node:path";
import { saveReviewsLink, saveVideoChecks } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { Check, Input, Note, Section, Tag } from "@/components/admin/parts";
import { adminPage } from "@/lib/admin/page";
import { listPatientVideos } from "@/lib/admin/videos";
import { getSettings } from "@/lib/content";
import { isStored } from "@/lib/patient-files";
import { isVideoCleared } from "@/lib/publishing";

export default async function ReviewsPage() {
  const { actor, t } = await adminPage("publish");
  const [{ googleReviewsUrl, googlePlaceId }, videos] = await Promise.all([getSettings(), listPatientVideos(actor)]);
  return (
    <div className="max-w-2xl">
      <h1>{t.reviews}</h1>
      <Section title={t.patientVideos}>
        <Note>{t.patientVideosHelp}</Note>
        <ul className="mt-6 space-y-6">
          {videos.map((video, i) => {
            const hasFile = isStored(video) || existsSync(join(process.cwd(), "public", video.src));
            return (
              <li key={video.slug} className="rounded-card border border-line p-5">
                <h3>{t.patientVideos} {i + 1} <Tag tone={hasFile && isVideoCleared(video) ? "good" : "plain"}>{hasFile && isVideoCleared(video) ? t.live : t.notLive}</Tag></h3>
                {hasFile
                  ? <video controls playsInline preload="none" poster={video.poster} aria-label={`${t.patientVideos} ${i + 1}`} className="my-4 aspect-[478/850] w-56 rounded-card bg-neem object-cover"><source src={video.src} type="video/mp4" /></video>
                  : <p className="my-4 text-brick">{t.videoMissing}</p>}
                <ActionForm action={saveVideoChecks.bind(null, video.slug)} labels={t}>
                  <Check id={`${video.slug}-consent`} name="consentOnFile" label={t.videoAsk1} defaultChecked={video.consentOnFile} />
                  <Check id={`${video.slug}-content`} name="contentReviewed" label={t.videoAsk2} defaultChecked={video.contentReviewed} />
                </ActionForm>
              </li>
            );
          })}
        </ul>
      </Section>
      <Section title={t.googleLink}>
        <div className="mb-6"><Note>{t.reviewsHelp}</Note></div>
        <ActionForm action={saveReviewsLink} labels={t}><Input label={t.googleLink} name="url" type="url" placeholder="https://maps.app.goo.gl/…" defaultValue={googleReviewsUrl} />
          <Input label={t.placeId} name="placeId" pattern="[A-Za-z0-9_\-]{20,300}" defaultValue={googlePlaceId} />
          <p className="text-base text-muted">{t.placeIdHelp}</p>
        </ActionForm>
      </Section>
    </div>
  );
}
