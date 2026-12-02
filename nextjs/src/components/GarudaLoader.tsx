interface GarudaLoaderProps {
  label?: string;
}

const GARUDA_PATHS = [
  {
    className: "gci-part-1",
    offsetTop: true,
    d: "M 80 144 L 35 166 C 27 170 24 174 22 180 C 17 185 15 193 17 199 C 19 202 22 200 26 196 C 32 191 40 192 47 191 C 54 190 61 187 67 183 L 80 144 Z",
  },
  {
    className: "gci-part-2",
    offsetTop: false,
    d: "M 134 52 L 126 52 C 119 52 115 56 113 63 L 78 175 L 87 175 C 94 175 98 171 100 164 L 134 52 Z",
  },
  {
    className: "gci-part-3",
    offsetTop: false,
    d: "M 169 34 L 160 34 C 153 34 149 38 147 45 L 78 267 L 87 267 C 94 267 98 263 100 256 L 169 34 Z",
  },
  {
    className: "gci-part-4",
    offsetTop: false,
    d: "M 185 72 L 176 72 C 169 72 165 76 163 83 L 124 211 L 133 211 C 140 211 144 207 146 200 L 185 72 Z",
  },
  {
    className: "gci-part-5",
    offsetTop: false,
    d: "M 193 126 L 185 126 C 179 126 176 129 174 135 L 163 171 L 171 171 C 177 171 180 168 182 162 L 193 126 Z",
  },
] as const;

export function GarudaLoader({ label }: GarudaLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label ?? "Memuat"}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center gap-3 bg-black/75 backdrop-blur-sm"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 210 290"
        width="120"
        height="166"
        aria-hidden="true"
      >
        {GARUDA_PATHS.map((path) => {
          const element = (
            <path
              key={path.className}
              className={`gci-stroke ${path.className}`}
              d={path.d}
            />
          );

          return path.offsetTop ? (
            <g key={path.className} transform="translate(0, -15)">
              {element}
            </g>
          ) : (
            element
          );
        })}
      </svg>
      {label && (
        <p className="text-sm font-medium tracking-wide text-zinc-200">{label}</p>
      )}
    </div>
  );
}
