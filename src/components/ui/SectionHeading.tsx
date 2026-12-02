import Link from "next/link";
import { ArrowRight } from "lucide-react";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  titleId?: string;
  description?: string;
  link?: { href: string; label: string };
};

export function SectionHeading({ eyebrow, title, titleId, description, link }: SectionHeadingProps) {
  return (
    <div className="mb-8 flex items-end justify-between gap-5">
      <div>
        <p className="mb-2 text-[11px] font-extrabold tracking-[.14em] text-[#a04100]">{eyebrow}</p>
        <h2 id={titleId} className="text-3xl font-extrabold tracking-[-1px]">{title}</h2>
        {description && <p className="mt-2 text-sm text-slate-500">{description}</p>}
      </div>
      {link && (
        <Link href={link.href} className="hidden shrink-0 items-center gap-2 pb-1 text-sm font-bold text-[#a04100] sm:flex">
          {link.label}<ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
