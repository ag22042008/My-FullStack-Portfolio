type HandDrawnUnderlineProps = {
  className?: string;
};

export function HandDrawnUnderline({ className = "" }: HandDrawnUnderlineProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 12"
      fill="none"
      preserveAspectRatio="none"
      className={`pointer-events-none block h-2.5 w-full text-orange ${className}`}
    >
      <path
        d="M3 8.5C54 3.2 127 2.4 237 6.8"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M14 10.2C78 6.8 156 6.1 226 9.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}
