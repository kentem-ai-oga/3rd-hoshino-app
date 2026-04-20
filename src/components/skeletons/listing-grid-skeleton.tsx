import ListingCardSkeleton from "./listing-card-skeleton";

type Props = {
  count?: number;
  columnsClassName?: string;
};

const DEFAULT_COUNT = 8;
const DEFAULT_COLUMNS = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

const ListingGridSkeleton = ({
  count = DEFAULT_COUNT,
  columnsClassName = DEFAULT_COLUMNS,
}: Props) => {
  return (
    <div className={`grid gap-10 ${columnsClassName}`}>
      {Array.from({ length: count }).map((_, index) => (
        <ListingCardSkeleton key={index} />
      ))}
    </div>
  );
};

export default ListingGridSkeleton;
