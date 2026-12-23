import { AlertTriangle } from "lucide-react";

// Marks a screen that is waiting for a backend endpoint, so it is obvious that
// the empty state is a missing API and not a bug in the page.
export default function BackendPendingNotice({ title, message, endpoints = [] }) {
  return (
    <section className="rounded-2xl border border-dashed border-warning/50 bg-warning/5 p-5">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-warning/15 text-warning">
          <AlertTriangle className="h-5 w-5" />
        </span>

        <div className="min-w-0 space-y-1">
          <h2 className="font-semibold">{title}</h2>

          {message && <p className="text-sm text-muted-foreground">{message}</p>}

          {endpoints.length > 0 && (
            <ul className="mt-2 space-y-1 text-xs" dir="ltr">
              {endpoints.map((endpoint) => (
                <li
                  key={endpoint}
                  className="rounded-md border bg-background/70 px-2 py-1 font-mono text-foreground/80"
                >
                  {endpoint}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
