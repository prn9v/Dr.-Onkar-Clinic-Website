import { changeOwnPassword } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { Input, Note } from "@/components/admin/parts";
import { adminPage } from "@/lib/admin/page";
import { PASSWORD_MIN } from "@/lib/admin/password";

export default async function PasswordPage() {
  const { actor, t } = await adminPage();
  const next = { type: "password", minLength: PASSWORD_MIN, maxLength: 128, required: true, autoComplete: "new-password" } as const;
  return (
    <div className="max-w-md">
      <h1 className="mb-6">{t.ownPassword}</h1>
      {actor.mustChangePassword && <div className="mb-6"><Note>{t.firstPassword}</Note></div>}
      <ActionForm action={changeOwnPassword} labels={t} next="/admin/login">
        <Input label={t.currentPassword} name="current" type="password" required autoComplete="current-password" />
        <Input label={t.newPassword} name="password" {...next} /><Input label={t.repeatPassword} name="repeat" {...next} />
      </ActionForm>
    </div>
  );
}
