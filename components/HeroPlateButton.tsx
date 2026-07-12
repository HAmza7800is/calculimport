import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Props = {
  href: string;
  label: string;
  variant?: "primary" | "secondary";
};

export default function HeroPlateButton({ href, label, variant = "primary" }: Props) {
  return (
    <Link href={href} className={`hero-cta hero-cta--${variant}`}>
      <span className="hero-cta__accent" aria-hidden />
      <span className="hero-cta__label">{label}</span>
      <ArrowRight className="hero-cta__icon" strokeWidth={2.25} aria-hidden />
    </Link>
  );
}
