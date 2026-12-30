// Small rounded icons drawn for this app. They take the text color, and the
// soft fill makes them look like stickers.
const icons = {
  home: (
    <>
      <path className="fill" d="M5 11v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7l-7-6Z" />
      <path d="m3.5 12 8.500-7.500 8.500 7.500M5.500 10.500V18a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-7.500M10 20v-4.500h4V20" />
    </>
  ),
  review: (
    <>
      <circle className="fill" cx="12" cy="12" r="7.500" />
      <path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300L19.500 9M19.500 4.500V9H15M12 8.500V12l2.500 1.500" />
    </>
  ),
  learn: (
    <>
      <path className="fill" d="M12 7C10 5 7 4.5 4 5v13c3-.5 6 0 8 2 2-2 5-2.5 8-2V5c-3-.5-6 0-8 2Z" />
      <path d="M12 7C10 5 7 4.5 4 5v13c3-.5 6 0 8 2 2-2 5-2.5 8-2V5c-3-.5-6 0-8 2ZM12 7v13" />
    </>
  ),
  words: (
    <>
      <rect className="fill" x="7" y="4" width="13" height="13" rx="3.5" />
      <rect x="7" y="4" width="13" height="13" rx="3.5" />
      <path d="M4 9v8a3.5 3.5 0 0 0 3.5 3.500H16M11 9h5M11 12.500h3" />
    </>
  ),
  practice: (
    <>
      <path className="fill" d="m5 15 10-10 4 4L9 19l-5 1 1-5Z" />
      <path d="m5 15 10-10 4 4L9 19l-5 1 1-5ZM13 7l4 4" />
    </>
  ),
  quiz: (
    <>
      <path className="fill" d="M12 4c5 0 8.5 3 8.5 7s-3.5 7-8.5 7c-1 0-2 0-3-.4L5 20l.8-3.800C4.3 15 3.5 13 3.5 11 3.5 7 7 4 12 4Z" />
      <path d="M12 4c5 0 8.5 3 8.5 7s-3.5 7-8.5 7c-1 0-2 0-3-.4L5 20l.8-3.800C4.3 15 3.5 13 3.5 11 3.5 7 7 4 12 4ZM10 9.300a2 2 0 1 1 2.7 1.900c-.5.2-.7.5-.7 1M12 14.700v.1" />
    </>
  ),
  search: (
    <>
      <circle className="fill" cx="10.5" cy="10.5" r="6.5" />
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 4.5 4.500M8 10a2.5 2.5 0 0 1 2.5-2.5" />
    </>
  ),
  plan: (
    <>
      <rect className="fill" x="4" y="5.5" width="16" height="14.5" rx="3.5" />
      <rect x="4" y="5.5" width="16" height="14.5" rx="3.5" />
      <path d="M8.5 3.500v4M15.5 3.500v4M9 14l2 2 4-4" />
    </>
  ),
  guide: (
    <>
      <path className="fill" d="M12 3.500a6 6 0 0 0-3.5 11c.6.4 1 1.2 1 2h5c0-.8.4-1.6 1-2a6 6 0 0 0-3.5-11Z" />
      <path d="M12 3.500a6 6 0 0 0-3.5 11c.6.4 1 1.2 1 2h5c0-.8.4-1.6 1-2a6 6 0 0 0-3.5-11ZM10 20h4" />
    </>
  ),
  profile: (
    <>
      <circle className="fill" cx="12" cy="8.5" r="4" />
      <path className="fill" d="M4.5 20c.5-4 3.5-6 7.5-6s7 2 7.5 6Z" />
      <path d="M12 12.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20c.5-4 3.5-6 7.5-6s7 2 7.5 6Z" />
    </>
  ),
  sun: (
    <>
      <circle className="fill" cx="12" cy="12" r="4" />
      <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 3v1.500M12 19.500V21M3 12h1.500M19.5 12H21M5.6 5.600l1.1 1.100M17.3 17.300l1.1 1.100M5.6 18.400l1.1-1.100M17.3 6.700l1.1-1.1" />
    </>
  ),
  moon: (
    <>
      <path className="fill" d="M19.5 14.500A8 8 0 0 1 9.5 4.500a8 8 0 1 0 10 10Z" />
      <path d="M19.5 14.500A8 8 0 0 1 9.5 4.500a8 8 0 1 0 10 10Z" />
    </>
  ),
  sound: (
    <>
      <path className="fill" d="M4 10v4h3.500L12 18V6L7.500 10Z" />
      <path d="M4 10v4h3.500L12 18V6L7.500 10ZM15 9.500a3.500 3.500 0 0 1 0 5M17.500 7a7 7 0 0 1 0 10" />
    </>
  ),
  bookmark: (
    <>
      <path className="fill" d="M7 4h10a1.500 1.500 0 0 1 1.500 1.500V20L12 15.500 5.500 20V5.500A1.500 1.500 0 0 1 7 4Z" />
      <path d="M7 4h10a1.500 1.500 0 0 1 1.500 1.500V20L12 15.500 5.500 20V5.500A1.500 1.500 0 0 1 7 4Z" />
    </>
  ),
  check: <path d="m5.5 12.5 4.5 4.5 8.5-9.5" />,
};

export type IconName = keyof typeof icons;

export default function Icon({
  name,
  className = "h-6 w-6",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`sakura-icon ${className}`}
    >
      {icons[name]}
    </svg>
  );
}
