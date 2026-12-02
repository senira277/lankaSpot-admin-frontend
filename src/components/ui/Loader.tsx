import { cn } from "@/lib/utils";

type LoaderProps = {
  size?: "sm" | "md" | "lg";
  fullScreen?: boolean;
  className?: string;
};

const sizes = {
  sm: "size-8",
  md: "size-12",
  lg: "size-20",
} as const;

export function Loader({ size = "md", fullScreen = false, className }: LoaderProps) {
  return (
    <div
      role="status"
      aria-label="Loading"
      aria-busy="true"
      className={cn(
        fullScreen ? "grid min-h-screen w-full place-items-center bg-white" : "grid w-full place-items-center",
        className,
      )}
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className={cn("overflow-visible", sizes[size])}
      >
        {/* track */}
        <circle cx="24" cy="24" r="22" stroke="#003a70" strokeOpacity="0.1" strokeWidth="1.5" />

        {/* spinning arc */}
        <g className="origin-center motion-safe:animate-[ls-spin_1.4s_cubic-bezier(0.5,0.1,0.5,0.9)_infinite]">
          <circle
            cx="24"
            cy="24"
            r="22"
            stroke="#ff8c00"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="34 140"
          />
        </g>

        {/* house + pin */}
        <g className="origin-center motion-safe:animate-[ls-breathe_2.8s_ease-in-out_infinite]">
          <path
            d="M14 25 L24 16 L34 25"
            stroke="#003a70"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M17.5 23.5 V32 H30.5 V23.5"
            stroke="#003a70"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="26.5" r="2.5" fill="#ff8c00" />
        </g>
      </svg>

      <style>{`
        @keyframes ls-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes ls-breathe {
          0%, 100% { opacity: 0.85; transform: scale(0.97); }
          50% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

export function LocalLoader({ size = "md", className }: Pick<LoaderProps, "size" | "className">) {
  return <Loader size={size} className={cn("min-h-48", className)} />;
}