import type { ReactNode } from "react";
import type { AvatarName } from "../data/profile";
import SakuraFlower from "./SakuraFlower";

const ink = "#4b2436";

function Face({ y = 56, children }: { y?: number; children?: ReactNode }) {
  return (
    <>
      <ellipse cx="37" cy={y} rx="3.5" ry="4.5" fill={ink} />
      <ellipse cx="63" cy={y} rx="3.5" ry="4.5" fill={ink} />
      <circle cx="38.3" cy={y - 1.5} r="1.2" fill="#fff" />
      <circle cx="64.3" cy={y - 1.5} r="1.2" fill="#fff" />
      <ellipse cx="28" cy={y + 9} rx="5" ry="3.2" fill="#ff9dbb" />
      <ellipse cx="72" cy={y + 9} rx="5" ry="3.2" fill="#ff9dbb" />
      {children ?? (
        <path
          d={`M44 ${y + 9}q3 4 6 0q3 4 6 0`}
          fill="none"
          stroke={ink}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </>
  );
}

const animals: Record<Exclude<AvatarName, "sakura">, ReactNode> = {
  cat: (
    <>
      <path d="M22 46 24 18q1-3 4 0l16 14ZM78 46 76 18q-1-3-4 0L56 32Z" fill="#ffd9a8" />
      <path d="m27 34 1-9 8 7ZM73 34l-1-9-8 7Z" fill="#ff9dbb" />
      <ellipse cx="50" cy="56" rx="33" ry="28" fill="#ffd9a8" />
      <path d="M50 28v9M42 30l1 7M58 30l-1 7" stroke="#e9a765" strokeWidth="3" strokeLinecap="round" />
      <Face />
    </>
  ),
  rabbit: (
    <>
      <ellipse cx="37" cy="24" rx="8.5" ry="20" fill="#fff" />
      <ellipse cx="63" cy="24" rx="8.5" ry="20" fill="#fff" />
      <ellipse cx="37" cy="25" rx="4" ry="13" fill="#ffc2d6" />
      <ellipse cx="63" cy="25" rx="4" ry="13" fill="#ffc2d6" />
      <ellipse cx="50" cy="60" rx="31" ry="26" fill="#fff" />
      <Face y={59} />
    </>
  ),
  bear: (
    <>
      <circle cx="26" cy="32" r="11" fill="#c98f66" />
      <circle cx="74" cy="32" r="11" fill="#c98f66" />
      <circle cx="26" cy="32" r="5.5" fill="#f3cfae" />
      <circle cx="74" cy="32" r="5.5" fill="#f3cfae" />
      <ellipse cx="50" cy="56" rx="33" ry="29" fill="#c98f66" />
      <ellipse cx="50" cy="66" rx="13" ry="10" fill="#f3cfae" />
      <Face y={53}>
        <ellipse cx="50" cy="61" rx="3.8" ry="2.8" fill={ink} />
        <path d="M45 67q5 4 10 0" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
      </Face>
    </>
  ),
  panda: (
    <>
      <circle cx="25" cy="32" r="11" fill="#4d4550" />
      <circle cx="75" cy="32" r="11" fill="#4d4550" />
      <ellipse cx="50" cy="56" rx="33" ry="29" fill="#fff" />
      <ellipse cx="36" cy="55" rx="9" ry="10.5" fill="#4d4550" transform="rotate(20 36 55)" />
      <ellipse cx="64" cy="55" rx="9" ry="10.5" fill="#4d4550" transform="rotate(-20 64 55)" />
      <circle cx="37" cy="54" r="3.2" fill="#fff" />
      <circle cx="63" cy="54" r="3.2" fill="#fff" />
      <ellipse cx="27" cy="69" rx="4.5" ry="3" fill="#ff9dbb" />
      <ellipse cx="73" cy="69" rx="4.5" ry="3" fill="#ff9dbb" />
      <path d="M45 67q5 5 10 0" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  chick: (
    <>
      <path d="M50 28q-7-10-1-15 1 5 5 5 6-1 6 3-1 6-10 7Z" fill="#ffc93c" />
      <circle cx="50" cy="57" r="31" fill="#ffe27a" />
      <Face y={54}>
        <path d="M43 62q7-6 14 0-7 9-14 0Z" fill="#ff9d4d" />
      </Face>
    </>
  ),
  fox: (
    <>
      <path d="M18 48 20 16q1-3 4 0l20 16ZM82 48 80 16q-1-3-4 0L56 32Z" fill="#f79a5e" />
      <path d="m25 34 0-10 9 8ZM75 34l0-10-9 8Z" fill="#7a4334" />
      <path d="M16 52q4-24 34-24t34 24q-6 32-34 34-28-2-34-34Z" fill="#f79a5e" />
      <path d="M17 58q18-4 33 14 15-18 33-14-7 26-33 28-26-2-33-28Z" fill="#fff" />
      <Face y={55}>
        <ellipse cx="50" cy="71" rx="4" ry="3" fill={ink} />
      </Face>
    </>
  ),
  frog: (
    <>
      <circle cx="31" cy="34" r="13" fill="#a8d98a" />
      <circle cx="69" cy="34" r="13" fill="#a8d98a" />
      <ellipse cx="50" cy="60" rx="34" ry="26" fill="#a8d98a" />
      <circle cx="31" cy="34" r="8" fill="#fff" />
      <circle cx="69" cy="34" r="8" fill="#fff" />
      <circle cx="32" cy="35" r="4.5" fill={ink} />
      <circle cx="68" cy="35" r="4.5" fill={ink} />
      <ellipse cx="26" cy="63" rx="5" ry="3.2" fill="#ff9dbb" />
      <ellipse cx="74" cy="63" rx="5" ry="3.2" fill="#ff9dbb" />
      <path d="M37 64q13 11 26 0" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
};

export default function Avatar({
  name,
  className = "h-10 w-10",
}: {
  name: AvatarName;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`avatar block shrink-0 overflow-hidden rounded-full ${className}`}
    >
      {name === "sakura" ? (
        <SakuraFlower face className="h-full w-full p-[6%]" />
      ) : (
        <svg viewBox="0 0 100 100" className="h-full w-full">
          {animals[name]}
        </svg>
      )}
    </span>
  );
}
