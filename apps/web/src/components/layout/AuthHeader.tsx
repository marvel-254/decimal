import Image from "next/image";
import Link from "next/link";

export function AuthHeader({ active }: { active: "login" | "register" }) {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Decimal home">
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-md border border-line bg-white">
              <Image src="/logo-mark.png" alt="" width={30} height={34} className="h-[30px] w-auto" priority />
            </span>
            <span className="text-[17px] font-bold tracking-tight text-ink">Decimal</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm" aria-label="Account">
            <Link href="/" className="font-medium text-charcoal transition-colors hover:text-ink">
              Home
            </Link>
            {active === "login" ? (
              <Link href="/register" className="font-semibold text-primary transition-colors hover:text-primary-dark">
                Register school
              </Link>
            ) : (
              <Link href="/login" className="font-semibold text-primary transition-colors hover:text-primary-dark">
                Sign in
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
