import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex select-none items-center justify-center whitespace-nowrap rounded-[20px] font-sans font-bold tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.92] active:shadow-clay-pressed";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] text-white shadow-clay-button hover:-translate-y-1 hover:shadow-clay-button-hover",
  secondary:
    "bg-white text-ink shadow-clay-button hover:-translate-y-1 hover:shadow-clay-button-hover hover:text-primary",
  ghost:
    "border-0 bg-transparent text-ink shadow-none hover:bg-primary/10 hover:text-primary active:shadow-clay-pressed-sm",
  danger:
    "bg-gradient-to-br from-[#FB7185] to-[#E11D48] text-white shadow-clay-button hover:-translate-y-1 hover:shadow-clay-button-hover",
};

const sizes: Record<Size, string> = {
  sm: "h-11 gap-1.5 px-5 text-sm",
  md: "h-14 gap-2 px-6 text-base",
  lg: "h-14 gap-2.5 px-7 text-base sm:h-16 sm:px-8 sm:text-lg",
};

type BaseProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children?: ReactNode;
};

type ButtonAsButton = BaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
    href?: undefined;
  };

type ButtonAsLink = BaseProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children" | "href"> & {
    href: string;
  };

export function Button(props: ButtonAsButton | ButtonAsLink) {
  const { variant = "primary", size = "md", className, children } = props;
  const classes = cn(base, variants[variant], sizes[size], className);

  if (props.href !== undefined) {
    const { variant: _v, size: _s, className: _c, children: _ch, href, ...rest } = props;
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  const { variant: _v, size: _s, className: _c, children: _ch, href: _h, ...rest } = props;
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}
