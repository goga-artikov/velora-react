import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { PerfumeIcon } from "../icons/PerfumeIcon";

interface SectionHeadingProps {
  title: string;
  note?: string; // sarlavha yonidagi qisqa izoh
  link?: { to: string; label: string };
  extra?: ReactNode;
}

/** Bo'lim sarlavhasi: PerfumeIcon + serif sarlavha + izoh / havola */
export default function SectionHeading({ title, note, link, extra }: SectionHeadingProps) {
  return (
    <div className="mb-10 grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
      <div className="flex items-end gap-4">
        <PerfumeIcon size={30} strokeWidth={1.2} className="mb-2 shrink-0 text-stone" />
        <h2 className="display text-5xl sm:text-6xl">{title}</h2>
      </div>
      <div className="flex items-end gap-6 md:justify-self-end">
        {note && <p className="max-w-xs text-[13px] leading-relaxed text-stone">{note}</p>}
        {extra}
        {link && (
          <Link to={link.to} className="link-quiet shrink-0">
            {link.label}
          </Link>
        )}
      </div>
    </div>
  );
}
