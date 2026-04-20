import WashiSkeleton from "@/components/washi-skeleton";

const ListingCardSkeleton = () => {
  return (
    <div aria-hidden className="block">
      <WashiSkeleton className="aspect-[4/3] w-full border border-border/60" />
      <div className="space-y-3 pt-5">
        <div className="flex items-center justify-between">
          <WashiSkeleton className="h-3 w-20" />
          <WashiSkeleton className="h-3 w-16" />
        </div>
        <WashiSkeleton className="h-6 w-3/4" />
        <WashiSkeleton className="h-px w-full" />
        <WashiSkeleton className="h-5 w-32" />
      </div>
    </div>
  );
};

export default ListingCardSkeleton;
