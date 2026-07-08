import Image from "next/image";

type HeaderProps = {
  logoUrl?: string | null;
  organizationName?: string;
};

export function Header({ logoUrl, organizationName }: HeaderProps = {}) {
  return (
    <header className="border-b border-ll-gray-light bg-ll-white shadow-card">
      <div className="mx-auto flex max-w-3xl items-center gap-4 px-4 py-5 sm:px-6">
        {logoUrl ? (
          <Image
            src={logoUrl}
            alt={organizationName ?? "Logo organizacji"}
            width={140}
            height={38}
            className="h-9 w-auto max-w-[160px] shrink-0 object-contain sm:h-10"
            priority
            unoptimized
          />
        ) : (
          <Image
            src="/longlife-logo.svg"
            alt="LongLife"
            width={140}
            height={38}
            className="h-9 w-auto shrink-0 bg-transparent sm:h-10"
            priority
          />
        )}
        <div className="h-8 w-px bg-ll-gray-light" aria-hidden />
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-ll-blue">
            Metabolic AI
          </p>
          <h1 className="text-base font-semibold leading-tight text-ll-navy sm:text-lg">
            {organizationName
              ? `Kwalifikacja · ${organizationName}`
              : "Kwalifikacja Lifestyle Medicine"}
          </h1>
        </div>
      </div>
    </header>
  );
}
