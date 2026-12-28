import Link from "next/link";
import { adminPage } from "@/lib/admin/page";
import { listLog } from "@/lib/admin/users";
import { formatTime } from "@/lib/hours";
import { formatDate, indiaDate, indiaTime } from "@/lib/time";
import type { AuditAction } from "@/messages/admin";

export default async function LogPage({ searchParams }: PageProps<"/admin/log">) {
  const { actor, lang, t } = await adminPage("manage");
  const page = Math.min(1000, Math.max(0, Math.trunc(Number((await searchParams).page)) || 0));
  const entries = await listLog(actor, page);
  const link = "inline-flex min-h-12 items-center text-tulsi underline underline-offset-4";
  return (
    <>
      <h1 className="mb-6">{t.log}</h1>
      <ul className="divide-y divide-line border-y border-line">
        {entries.slice(0, 50).map((e) => (
          <li key={e._id.toString()} className="grid gap-x-5 py-3 sm:grid-cols-[13rem_1fr]">
            <p className="text-base text-muted">{formatDate(indiaDate(e.createdAt), lang, "short")}, {formatTime(indiaTime(e.createdAt), lang)}</p>
            <p><strong>{e.userName}</strong>: {t.actions[e.action as AuditAction] ?? e.action}{e.target && `, ${e.target}`}{e.detail && <span className="block text-base break-words text-muted">{e.detail}</span>}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex gap-6">{page > 0 && <Link href={`/admin/log?page=${page - 1}`} className={link}>← {t.newer}</Link>}{entries.length > 50 && <Link href={`/admin/log?page=${page + 1}`} className={link}>{t.older} →</Link>}</p>
    </>
  );
}
