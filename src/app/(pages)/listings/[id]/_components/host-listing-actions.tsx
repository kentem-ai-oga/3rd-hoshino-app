import Link from "next/link";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ROUTES } from "@/constants";
import { HOST_LISTING_ACTIONS_COPY } from "@/constants/copy";

type Props = {
  listingId: string;
};

const HostListingActions = ({ listingId }: Props) => (
  <Card className="rounded-none border-border/60 bg-card">
    <CardContent className="space-y-6 py-6">
      <div className="space-y-3 border-b border-border/50 pb-5">
        <span className="block font-body text-[11px] uppercase tracking-[0.5em] text-primary">
          {HOST_LISTING_ACTIONS_COPY.eyebrow}
        </span>
        <h3 className="font-display text-xl leading-[1.4] tracking-[0.08em] text-foreground">
          {HOST_LISTING_ACTIONS_COPY.headline}
        </h3>
        <div className="ink-rule w-16" />
        <p className="font-body text-xs leading-relaxed tracking-[0.08em] text-muted-foreground">
          {HOST_LISTING_ACTIONS_COPY.body}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <Button
          asChild
          className="w-full rounded-none bg-primary py-6 font-body text-sm tracking-[0.25em] text-primary-foreground hover:bg-primary/90"
        >
          <Link href={ROUTES.HOST_LISTING_EDIT(listingId)}>
            <Pencil className="mr-2 h-4 w-4" />
            {HOST_LISTING_ACTIONS_COPY.editCta}
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="w-full rounded-none border-border font-body text-sm tracking-[0.25em]"
        >
          <Link href={ROUTES.HOST_DASHBOARD}>
            {HOST_LISTING_ACTIONS_COPY.dashboardCta}
          </Link>
        </Button>
      </div>
    </CardContent>
  </Card>
);

export default HostListingActions;
