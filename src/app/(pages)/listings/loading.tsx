import { LISTINGS_PAGE_COPY, SECTION_LABELS } from "@/constants/copy";
import ListingGridSkeleton from "@/components/skeletons/listing-grid-skeleton";
import WashiSkeleton from "@/components/washi-skeleton";

const ListingsLoading = () => {
  return (
    <div>
      <section className="border-b border-border/50 washi-texture py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-12 grid items-start gap-8 md:grid-cols-[auto_1fr] md:gap-16">
            <span className="font-display text-6xl leading-none text-primary">
              {SECTION_LABELS.MA}
            </span>
            <div className="max-w-2xl space-y-6">
              <h1 className="font-display text-4xl tracking-[0.08em] md:text-5xl">
                {LISTINGS_PAGE_COPY.headline}
              </h1>
              <div className="ink-rule" />
              <p className="font-body text-sm leading-relaxed text-muted-foreground">
                {LISTINGS_PAGE_COPY.body}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="font-display text-lg tracking-[0.25em]">
              {LISTINGS_PAGE_COPY.filterHeading}
            </h2>
            <div className="grid gap-4 md:grid-cols-4">
              <WashiSkeleton className="h-10 w-full" />
              <WashiSkeleton className="h-10 w-full" />
              <WashiSkeleton className="h-10 w-full" />
              <WashiSkeleton className="h-10 w-full" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4 md:px-6">
          <WashiSkeleton className="mb-10 h-4 w-40" />
          <ListingGridSkeleton />
        </div>
      </section>
    </div>
  );
};

export default ListingsLoading;
