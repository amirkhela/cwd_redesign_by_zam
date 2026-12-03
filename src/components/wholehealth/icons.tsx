const P: Record<string, string> = {
  van: "M2 7h11v9H2zM13 10h4l4 3v3h-8zM6.5 18.5a1.8 1.8 0 1 0 0-.01M17 18.5a1.8 1.8 0 1 0 0-.01",
  chat: "M4 5h16v11H10l-4 4v-4H4zM8 9h8M8 12h5",
  flask: "M10 3h4M11 3v6l-5 9a2 2 0 0 0 2 3h8a2 2 0 0 0 2-3l-5-9V3M8 15h8",
  grid: "M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16",
  shield: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4",
  list: "M6 4h12v17H6zM9 2.8h6V6H9zM9 10h6M9 13.5h6M9 17h4",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  heart: "M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z",
  plus: "M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.500H4v-5h5.500z",
  leaf: "M5 19c0-9 5-14 15-14 0 10-5 15-13 14M5 19c2-5 5-8 9-10",
  screen: "M3 5h18v11H3zM9 20h6M12 16v4",
  pill: "M8.500 20a4.500 4.500 0 0 1-3.200-7.700l7-7a4.500 4.500 0 0 1 6.400 6.400l-7 7A4.500 4.500 0 0 1 8.500 20zM8.800 8.800l6.400 6.400",
  swap: "M4 8h14l-4-4M20 16H6l4 4",
  phone: "M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a1.500 1.500 0 0 1-1.500 1.500A15.500 15.500 0 0 1 3.500 5.500 1.500 1.500 0 0 1 5 4z",
  pin: "M12 21s-7-6.500-7-11.500a7 7 0 0 1 14 0C19 14.500 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.500 2",
  check: "M5 12.500l4.500 4.500L19 7.500",
  search: "M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L20 20",
};

export default function Icon({ name, size = 24 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name] ?? P.plus} />
    </svg>
  );
}
