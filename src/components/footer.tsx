import Link from "next/link";
import { BRAND, FOOTER_COPY, NAV_COPY } from "@/constants/copy";
import { ROUTES } from "@/constants";

const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="washi-texture-sumi border-t border-washi-sumi-sub">
      <div className="container mx-auto grid gap-12 px-4 py-16 md:grid-cols-3 md:px-6">
        <div className="space-y-4">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-3xl tracking-[0.18em] text-washi-kinari">
              {BRAND.NAME_JA}
            </span>
            <span className="font-body text-xs uppercase tracking-[0.5em] text-washi-kinari/60">
              {BRAND.NAME_EN}
            </span>
          </div>
          <p className="max-w-xs font-body text-sm leading-relaxed text-washi-kinari/70">
            {FOOTER_COPY.claim}
          </p>
        </div>

        <nav aria-label={FOOTER_COPY.navLabel} className="space-y-4">
          <h3 className="font-display text-sm tracking-[0.35em] text-washi-kinari/80">
            {FOOTER_COPY.navLabel}
          </h3>
          <ul className="space-y-2 font-body text-sm text-washi-kinari/60">
            <li>
              <Link
                href={ROUTES.HOME}
                className="transition-colors hover:text-washi-kinari"
              >
                {NAV_COPY.home}
              </Link>
            </li>
            <li>
              <Link
                href={ROUTES.LISTINGS}
                className="transition-colors hover:text-washi-kinari"
              >
                {NAV_COPY.listings}
              </Link>
            </li>
            <li>
              <Link
                href={ROUTES.DASHBOARD}
                className="transition-colors hover:text-washi-kinari"
              >
                {NAV_COPY.dashboard}
              </Link>
            </li>
            <li>
              <Link
                href={ROUTES.HOST_DASHBOARD}
                className="transition-colors hover:text-washi-kinari"
              >
                {NAV_COPY.hostDashboard}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="flex flex-col justify-between gap-8">
          <div className="shu-rule" />
          <p className="font-body text-xs tracking-[0.25em] text-washi-kinari/50">
            {FOOTER_COPY.copyrightPrefix}
            {year}
            {FOOTER_COPY.copyrightSuffix}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
