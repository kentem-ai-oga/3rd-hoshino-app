import WashiSkeleton from "@/components/washi-skeleton";

const EXTRA_IMAGE_COUNT = 4;

const ListingDetailLoading = () => {
  return (
    <div>
      <section className="washi-texture py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid gap-12 lg:grid-cols-3 lg:gap-16">
            <div className="space-y-10 lg:col-span-2">
              <WashiSkeleton className="aspect-[4/3] w-full border border-border/60" />

              <div className="grid grid-cols-4 gap-3">
                {Array.from({ length: EXTRA_IMAGE_COUNT }).map((_, index) => (
                  <WashiSkeleton
                    key={index}
                    className="aspect-[4/3] w-full border border-border/60"
                  />
                ))}
              </div>

              <div className="space-y-4">
                <WashiSkeleton className="h-3 w-24" />
                <WashiSkeleton className="h-10 w-3/4" />
                <WashiSkeleton className="h-4 w-40" />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <WashiSkeleton className="h-20 w-full border border-border/60" />
                <WashiSkeleton className="h-20 w-full border border-border/60" />
                <WashiSkeleton className="h-20 w-full border border-border/60" />
              </div>

              <div className="space-y-4">
                <WashiSkeleton className="h-5 w-32" />
                <WashiSkeleton className="h-px w-full" />
                <div className="space-y-2">
                  <WashiSkeleton className="h-3 w-full" />
                  <WashiSkeleton className="h-3 w-[95%]" />
                  <WashiSkeleton className="h-3 w-[90%]" />
                  <WashiSkeleton className="h-3 w-[85%]" />
                  <WashiSkeleton className="h-3 w-[70%]" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-5 border border-border/60 bg-card p-6">
                <WashiSkeleton className="h-5 w-40" />
                <WashiSkeleton className="h-px w-full" />
                <WashiSkeleton className="h-10 w-full" />
                <WashiSkeleton className="h-10 w-full" />
                <WashiSkeleton className="h-10 w-full" />
                <WashiSkeleton className="h-12 w-full" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ListingDetailLoading;
