import WashiSkeleton from "@/components/washi-skeleton";

const IMAGE_SLOT_COUNT = 5;

const HostListingEditLoading = () => {
  return (
    <div className="washi-texture py-16 md:py-24">
      <div className="container mx-auto max-w-3xl px-4 md:px-6">
        <div className="mb-10 space-y-4">
          <WashiSkeleton className="h-3 w-20" />
          <WashiSkeleton className="h-10 w-80" />
          <WashiSkeleton className="h-px w-40" />
        </div>

        <div className="space-y-8 border border-border/60 bg-card p-6 md:p-10">
          <div className="space-y-3">
            <WashiSkeleton className="h-3 w-24" />
            <WashiSkeleton className="h-10 w-full" />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <WashiSkeleton className="h-3 w-20" />
              <WashiSkeleton className="h-10 w-full" />
            </div>
            <div className="space-y-3">
              <WashiSkeleton className="h-3 w-28" />
              <WashiSkeleton className="h-10 w-full" />
            </div>
          </div>

          <div className="space-y-3">
            <WashiSkeleton className="h-3 w-28" />
            <WashiSkeleton className="h-32 w-full" />
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-3">
              <WashiSkeleton className="h-3 w-16" />
              <WashiSkeleton className="h-10 w-full" />
            </div>
            <div className="space-y-3">
              <WashiSkeleton className="h-3 w-16" />
              <WashiSkeleton className="h-10 w-full" />
            </div>
            <div className="space-y-3">
              <WashiSkeleton className="h-3 w-20" />
              <WashiSkeleton className="h-10 w-full" />
            </div>
          </div>

          <div className="space-y-3">
            <WashiSkeleton className="h-3 w-16" />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              {Array.from({ length: IMAGE_SLOT_COUNT }).map((_, index) => (
                <WashiSkeleton
                  key={index}
                  className="aspect-[4/3] w-full border border-border/60"
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <WashiSkeleton className="h-12 w-48" />
            <WashiSkeleton className="h-12 w-32" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HostListingEditLoading;
