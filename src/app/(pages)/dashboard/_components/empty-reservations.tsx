import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants";
import { DASHBOARD_COPY } from "@/constants/copy";

type Props = {
  type: "upcoming" | "past";
};

const EmptyReservations = ({ type }: Props) => {
  const isUpcoming = type === "upcoming";
  return (
    <div className="border border-dashed border-border/60 bg-card px-6 py-16 text-center">
      <div className="mx-auto max-w-md space-y-4">
        <h3 className="font-display text-xl tracking-[0.1em] text-foreground">
          {isUpcoming
            ? DASHBOARD_COPY.emptyUpcomingTitle
            : DASHBOARD_COPY.emptyPastTitle}
        </h3>
        <p className="font-body text-sm text-muted-foreground">
          {isUpcoming
            ? DASHBOARD_COPY.emptyUpcomingBody
            : DASHBOARD_COPY.emptyPastBody}
        </p>
        {isUpcoming && (
          <Button
            asChild
            className="rounded-none bg-primary font-body tracking-[0.25em] text-primary-foreground"
          >
            <Link href={ROUTES.LISTINGS}>
              {DASHBOARD_COPY.emptyUpcomingCta}
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
};

export default EmptyReservations;
