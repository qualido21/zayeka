import Link from "next/link";

type PrimaryButtonProps = {
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  type?: "button" | "submit";
};

const baseClassName =
  "inline-flex min-h-11 items-center justify-center rounded-sm bg-saffron-gold px-7 py-3.5 font-body text-base font-semibold text-pure-linen transition-colors hover:bg-saffron-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron-gold focus-visible:ring-offset-2 focus-visible:ring-offset-warm-ivory";

export function PrimaryButton({
  href,
  onClick,
  children,
  className = "",
  type = "button",
}: PrimaryButtonProps) {
  const classes = `${baseClassName} ${className}`;

  if (onClick) {
    return (
      <button type={type} onClick={onClick} className={classes}>
        {children}
      </button>
    );
  }

  return (
    <Link href={href ?? "#reserve"} className={classes}>
      {children}
    </Link>
  );
}
