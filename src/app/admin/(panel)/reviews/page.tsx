import { saveReviewsLink } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { Input, Note } from "@/components/admin/parts";
import { adminPage } from "@/lib/admin/page";
import { getSettings } from "@/lib/content";

export default async function ReviewsPage() {
  const { t } = await adminPage("publish");
  const { googleReviewsUrl, googlePlaceId } = await getSettings();
  return (
    <div className="max-w-2xl">
      <h1>{t.reviews}</h1>
      <div className="my-6"><Note>{t.reviewsHelp}</Note></div>
      <ActionForm action={saveReviewsLink} labels={t}><Input label={t.googleLink} name="url" type="url" placeholder="https://maps.app.goo.gl/…" defaultValue={googleReviewsUrl} />
        <Input label={t.placeId} name="placeId" pattern="[A-Za-z0-9_\-]{20,300}" defaultValue={googlePlaceId} />
        <p className="text-base text-muted">{t.placeIdHelp}</p>
      </ActionForm>
    </div>
  );
}
