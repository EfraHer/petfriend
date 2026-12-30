import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="logo">
      <svg viewBox="0 0 32 30" width="26" height="24" aria-hidden="true" fill="currentColor">
        <ellipse cx="5" cy="12" rx="3.6" ry="4.6" />
        <ellipse cx="12" cy="5.5" rx="3.6" ry="4.8" />
        <ellipse cx="20" cy="5.5" rx="3.6" ry="4.8" />
        <ellipse cx="27" cy="12" rx="3.6" ry="4.6" />
        <path d="M16 13C10.5 13 6.5 19 6.5 23c0 3 2 4.5 4.7 4.5 2 0 3-1 4.8-1s2.8 1 4.8 1c2.7 0 4.7-1.5 4.7-4.5 0-4-4-10-9.5-10z" />
      </svg>
      PetFriend
    </Link>
  );
}
