import Link from "next/link";

type Props = {
  href: string;
  label: string;
  plateCode: string;
  /** Mes/año en la franja roja, p. ej. "06/26" */
  plateExpiry: string;
  variant?: "primary" | "secondary";
  wide?: boolean;
};

export default function HeroPlateButton({
  href,
  label,
  plateCode,
  plateExpiry,
  variant = "primary",
  wide = false,
}: Props) {
  const [month, year] = plateExpiry.split("/");

  return (
    <Link
      href={href}
      aria-label={label}
      className={`plate-cta plate-cta--${variant}${wide ? " plate-cta--wide" : ""}`}
    >
      <span className="plate-cta__face plate-cta__face--default">{label}</span>
      <span className="plate-cta__face plate-cta__face--plate" aria-hidden>
        <span className="plate-cta__code">{plateCode}</span>
        <span className="plate-cta__red">
          <span className="plate-cta__date">{month}</span>
          <span className="plate-cta__date">{year}</span>
        </span>
      </span>
    </Link>
  );
}
