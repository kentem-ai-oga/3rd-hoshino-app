type Props = {
  className?: string;
  ariaLabel?: string;
};

const InkBrushLoader = ({ className = "", ariaLabel }: Props) => (
  <span
    role={ariaLabel ? "status" : undefined}
    aria-label={ariaLabel}
    className={`inline-flex items-center justify-center ${className}`}
  >
    <svg
      viewBox="0 0 100 20"
      xmlns="http://www.w3.org/2000/svg"
      className="h-3 w-20"
      aria-hidden
    >
      <path
        d="M 4 12 C 20 6, 38 16, 56 10 S 84 14, 96 8"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
        pathLength={100}
        className="ink-brush-stroke"
      />
    </svg>
  </span>
);

export default InkBrushLoader;
