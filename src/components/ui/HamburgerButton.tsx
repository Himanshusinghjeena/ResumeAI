/**
 * HamburgerButton.tsx
 * Single mobile menu toggle button — replaces the same inline SVG in every page header.
 */

interface HamburgerButtonProps {
  onClick: () => void;
  label?: string;
}

export function HamburgerButton({ onClick, label = "Open menu" }: HamburgerButtonProps) {
  return (
    <button
      onClick={onClick}
      className="lg:hidden p-1.5 text-white/40 hover:text-white transition-colors"
      aria-label={label}
    >
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 8h16M4 16h16" />
      </svg>
    </button>
  );
}
