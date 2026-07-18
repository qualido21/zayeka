export function PrivacyBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-pill bg-teal-smoke px-3 py-1.5 font-body text-[11px] font-semibold uppercase tracking-wide text-pure-linen">
      <svg
        className="h-3.5 w-3.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden
      >
        <path d="M12 3 4 6v6c0 5 3.5 8.5 8 9 4.5-.5 8-4 8-9V6l-8-3z" />
      </svg>
      No phone or email needed
    </span>
  );
}
