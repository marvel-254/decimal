import Image from "next/image";
import Link from "next/link";

export function AuthHeader({ active }: { active: "login" | "register" }) {
  return (
    <header className="px-3 pt-3 sm:px-6 sm:pt-5">
      <div className="mx-auto max-w-5xl rounded-[28px] border border-white/80 bg-white/70 px-4 shadow-clay-card backdrop-blur-xl sm:rounded-[36px] sm:px-7">
        <div className="flex h-16 items-center justify-between gap-4 sm:h-20">
          <Link href="/" className="flex items-center gap-3" aria-label="Decimal home">
            <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#C4B5FD] to-[#7C3AED] p-2 shadow-clay-button">
              <Image src="/logo-mark.png" alt="" width={30} height={34} className="h-[28px] w-auto brightness-0 invert" priority />
            </span>
            <span className="font-serif text-xl font-black tracking-tight text-ink sm:text-2xl">Decimal</span>
          </Link>
          <nav className="flex items-center gap-5 text-sm font-bold" aria-label="Account">
            <Link href="/" className="rounded-full px-3 py-2 text-ink transition-colors hover:bg-primary/10 hover:text-primary">
              Home
            </Link>
            {active === "login" ? (
              <Link href="/register" className="rounded-full bg-primary/10 px-4 py-2 text-primary transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-white">
                Register school
              </Link>
            ) : (
              <Link href="/login" className="rounded-full bg-primary/10 px-4 py-2 text-primary transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-white">
                Sign in
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
