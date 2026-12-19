import Button from "@/components/ui/Button/Button";
import { IconInfo } from "@/components/icons";

/**
 * A page or section that failed to load. Always says what to do next:
 * try again, and where to get help if it keeps happening.
 *   reference  error id to quote to support (e.g. Next's error.digest)
 */
export default function ErrorState({
  title = "This page didn't load",
  description = "Something went wrong on our side. Your money and cards are not affected.",
  onRetry,
  reference,
}) {
  return (
    <section className="bm_glass grid min-h-[420px] flex-1 place-items-center p-8" role="alert">
      <div className="flex max-w-[420px] flex-col items-center text-center">
        <span
          className="mb-4 grid size-12 place-items-center rounded-md bg-[color-mix(in_oklab,var(--danger)_14%,transparent)] text-[color-mix(in_oklab,var(--danger)_70%,#fff)]"
          aria-hidden
        >
          <IconInfo size={22} />
        </span>
        <h2 className="text-18 font-bold">{title}</h2>
        <p className="mt-2 text-14 text-muted">{description}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {onRetry && <Button onClick={onRetry}>Try again</Button>}
          <Button href="/support" variant="secondary">
            Contact support
          </Button>
        </div>
        {reference && (
          <p className="mt-4 text-12 text-muted">
            Reference <span className="bm_tabular">{reference}</span>
          </p>
        )}
      </div>
    </section>
  );
}
