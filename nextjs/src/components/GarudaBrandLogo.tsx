interface GarudaBrandLogoProps {
  variant?: "horizontal" | "vertical";
  tone?: "red" | "white";
  className?: string;
}

export function GarudaBrandLogo({
  variant = "horizontal",
  tone = "red",
  className = "",
}: GarudaBrandLogoProps) {
  const colorClass = tone === "white" ? "text-white" : "text-[#EE1D23]";
  const isVertical = variant === "vertical";

  return (
    <div
      className={`inline-flex select-none items-center ${
        isVertical ? "flex-col text-center gap-3" : "flex-row gap-2.5"
      } ${colorClass} ${className}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="10 28 190 246"
        aria-hidden="true"
        className={isVertical ? "h-28 w-auto shrink-0" : "h-10 w-auto shrink-0"}
      >
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g transform="translate(0, -15)">
            <path d="M 80 144 L 35 166 C 27 170 24 174 22 180 C 17 185 15 193 17 199 C 19 202 22 200 26 196 C 32 191 40 192 47 191 C 54 190 61 187 67 183 L 80 144 Z" />
          </g>
          <path d="M 134 52 L 126 52 C 119 52 115 56 113 63 L 78 175 L 87 175 C 94 175 98 171 100 164 L 134 52 Z" />
          <path d="M 169 34 L 160 34 C 153 34 149 38 147 45 L 78 267 L 87 267 C 94 267 98 263 100 256 L 169 34 Z" />
          <path d="M 185 72 L 176 72 C 169 72 165 76 163 83 L 124 211 L 133 211 C 140 211 144 207 146 200 L 185 72 Z" />
          <path d="M 193 126 L 185 126 C 179 126 176 129 174 135 L 163 171 L 171 171 C 177 171 180 168 182 162 L 193 126 Z" />
        </g>
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={
            isVertical
              ? "text-2xl font-extrabold tracking-[0.2em]"
              : "text-[17px] font-extrabold tracking-[0.16em] sm:text-[19px]"
          }
        >
          GARUDA
        </span>
        <span
          className={
            isVertical
              ? "mt-1.5 text-[11px] font-semibold tracking-[0.24em]"
              : "mt-0.5 text-[9px] font-semibold tracking-[0.2em] sm:text-[9.5px]"
          }
        >
          CYBER INDONESIA
        </span>
      </div>
    </div>
  );
}

