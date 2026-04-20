import WashiSkeleton from "@/components/washi-skeleton";

const RESERVATION_CARD_COUNT = 3;

const DashboardLoading = () => {
  return (
    <div>
      <section className="washi-texture border-b border-border/50 py-16 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col items-start gap-8 md:flex-row md:items-center md:gap-12">
            <WashiSkeleton className="h-24 w-24 rounded-full md:h-28 md:w-28" />
            <div className="w-full max-w-lg space-y-3">
              <WashiSkeleton className="h-3 w-24" />
              <WashiSkeleton className="h-10 w-64" />
              <div className="flex gap-4">
                <WashiSkeleton className="h-3 w-40" />
                <WashiSkeleton className="h-3 w-28" />
              </div>
              <WashiSkeleton className="mt-4 h-10 w-48 border border-border" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4 md:px-6">
          <WashiSkeleton className="mb-8 h-7 w-40" />
          <div className="mb-8 flex gap-0 border border-border">
            <WashiSkeleton className="h-10 w-32" />
            <WashiSkeleton className="h-10 w-28" />
          </div>
          <div className="space-y-6">
            {Array.from({ length: RESERVATION_CARD_COUNT }).map((_, index) => (
              <WashiSkeleton
                key={index}
                className="h-40 w-full border border-border/60"
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default DashboardLoading;
