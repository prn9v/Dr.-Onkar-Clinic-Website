export const controlStyle =
  "mt-1 block min-h-[52px] w-full rounded-control border border-muted bg-white px-4 text-body aria-invalid:border-2 aria-invalid:border-brick";

export function Field({ id, label, note, error, children }: { id: string; label: string; note?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="font-medium">{label}{note && <span className="font-normal text-muted"> ({note})</span>}</label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1 text-base text-brick">{error}</p>}
    </div>
  );
}

/** Links a control to its error message for screen readers. */
export const describedBy = (id: string, invalid: boolean) => ({
  id, "aria-invalid": invalid, "aria-describedby": invalid ? `${id}-error` : undefined,
});
