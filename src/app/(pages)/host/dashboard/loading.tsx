import ListingGridSkeleton from "@/components/skeletons/listing-grid-skeleton";
import WashiSkeleton from "@/components/washi-skeleton";

const HostDashboardLoading = () => {
  return (
    <div>
      <section className="washi-texture border-b border-border/50 py-16 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl space-y-4">
              <WashiSkeleton className="h-3 w-20" />
              <WashiSkeleton className="h-12 w-72" />
              <WashiSkeleton className="h-px w-40" />
              <WashiSkeleton className="h-4 w-64" />
            </div>
            <WashiSkeleton className="h-12 w-56" />
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4 md:px-6">
          <WashiSkeleton className="mb-8 h-6 w-40" />
          <ListingGridSkeleton count={6} columnsClassName="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" />
        </div>
      </section>
    </div>
  );
};

export default HostDashboardLoading;
