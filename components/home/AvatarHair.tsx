import { useBranchFire } from "../common/sigils/branchFire";

// Only accent individual locks. The original portrait supplies the black base.
export function AvatarHair() {
  const fire = useBranchFire();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 512 512"
      className="pointer-events-none absolute inset-0 size-full"
      data-avatar-hair=""
      style={{ color: fire === "red" ? "#ed4216" : "#087fff" }}
      fill="var(--wave-hair, currentColor)"
    >
      <path opacity=".35" d="
        M139 190 Q158 184 167 173 Q160 187 139 190 Z
        M151 156 Q132 150 135 123 Q138 145 151 156 Z
        M188 103 Q184 66 215 48 Q194 68 188 103 Z
        M227 79 Q244 43 280 31 Q249 48 227 79 Z
        M285 69 Q314 40 346 47 Q318 48 285 69 Z
        M338 81 Q370 99 384 79 Q375 104 338 81 Z"/>
      <path opacity=".56" d="
        M159 209 Q157 179 194 173 Q217 171 227 161 Q214 177 194 180 Q167 184 159 209 Z
        M229 145 Q201 111 255 95 Q225 111 229 145 Z
        M249 137 Q248 106 287 90 Q316 82 340 105 Q292 80 249 137 Z
        M306 118 Q351 104 367 151 Q348 116 306 118 Z"/>
    </svg>
  );
}
