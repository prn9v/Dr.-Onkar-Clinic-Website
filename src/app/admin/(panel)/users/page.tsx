import { addUser, resetPassword, updateUser } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { Check, Input, Section, Select, Tag } from "@/components/admin/parts";
import { adminPage } from "@/lib/admin/page";
import { PASSWORD_MIN } from "@/lib/admin/password";
import { ROLES } from "@/lib/admin/roles";
import { listUsers } from "@/lib/admin/users";

export default async function UsersPage() {
  const { actor, t } = await adminPage("manage");
  const users = await listUsers(actor);
  const roles = ROLES.map((role): [string, string] => [role, t[role]]);
  return (
    <>
      <h1 className="mb-6">{t.users}</h1>
      <ul className="max-w-2xl space-y-4">
        {users.map((user) => {
          const id = user._id.toString();
          return (
            <li key={id} className="rounded-card border border-line p-5">
              <h2 className="text-h3!">{user.name}</h2>
              <p className="text-base text-muted">{user.login}, {t[user.role]} {!user.active && <Tag tone="warn">{t.off}</Tag>}</p>
              <details className="mt-2">
                <summary className="min-h-12 cursor-pointer py-2 text-tulsi">{t.open}</summary>
                <ActionForm action={updateUser.bind(null, id)} labels={t} className="mt-2">
                  <Select id={`role-${id}`} label={t.role} name="role" options={roles} defaultValue={user.role} />
                  <Check label={t.isDoctor} name="isDoctor" defaultChecked={user.isDoctor} /><Check label={t.active} name="active" defaultChecked={user.active} />
                </ActionForm>
                <ActionForm action={resetPassword.bind(null, id)} labels={t} submit={t.reset} variant="outline" clear className="mt-6 border-t border-line pt-5">
                  <Input id={`password-${id}`} label={`${t.resetPassword}. ${t.tempPassword}`} name="password" type="password" minLength={PASSWORD_MIN} maxLength={128} required autoComplete="new-password" />
                </ActionForm>
              </details>
            </li>
          );
        })}
      </ul>
      <Section title={t.addUser}>
        <ActionForm action={addUser} labels={t} submit={t.add} clear className="max-w-2xl">
          <Input label={t.fullName} name="name" required minLength={2} maxLength={80} autoComplete="off" />
          <Input label={t.login} name="login" required minLength={3} maxLength={80} pattern="[A-Za-z0-9._@+\-]+" autoCapitalize="none" autoComplete="off" />
          <Select label={t.role} name="role" options={roles} defaultValue="reception" />
          <Check label={t.isDoctor} name="isDoctor" />
          <Input label={t.tempPassword} name="password" type="password" minLength={PASSWORD_MIN} maxLength={128} required autoComplete="new-password" />
        </ActionForm>
      </Section>
    </>
  );
}
