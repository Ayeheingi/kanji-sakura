type Props = {
  className?: string;
  face?: boolean;
  petals?: number; // how many of the five petals are open
};

const petal =
  "M100 100C70 84 58 52 74 26C80 16 90 14 96 22L100 28L104 22C110 14 120 16 126 26C142 52 130 84 100 100Z";
const turns = [0, 72, 144, 216, 288];

export default function SakuraFlower({ className, face = false, petals = 5 }: Props) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      {turns.map((turn, index) => (
        <g key={turn} opacity={index < petals ? 1 : 0.25} transform={`rotate(${turn} 100 100)`}>
          <path d={petal} fill="#ffb0ca" stroke="#fff6f9" strokeWidth="4" strokeLinejoin="round" />
          <path d="M100 96C86 80 82 62 88 44C94 60 98 76 100 96Z" fill="#ffcadb" />
        </g>
      ))}
      {face ? (
        <>
          <circle cx="100" cy="102" r="36" fill="#fff6f9" />
          <ellipse cx="88" cy="99" rx="4" ry="5.5" fill="#4b2436" />
          <ellipse cx="112" cy="99" rx="4" ry="5.5" fill="#4b2436" />
          <circle cx="89.5" cy="97" r="1.4" fill="#fff" />
          <circle cx="113.5" cy="97" r="1.4" fill="#fff" />
          <ellipse cx="79" cy="109" rx="6" ry="4" fill="#ff9dbb" />
          <ellipse cx="121" cy="109" rx="6" ry="4" fill="#ff9dbb" />
          <path d="M94 109Q100 116 106 109" fill="none" stroke="#4b2436" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <circle cx="100" cy="100" r="16" fill="#e8608c" />
      )}
    </svg>
  );
}
