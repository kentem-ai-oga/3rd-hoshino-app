import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createServerClient } from "@/lib/supabase/server";
import { ROUTES } from "@/constants";
import {
  FEATURED_LISTING_COUNT,
  HERO_IMAGE_SRCS,
} from "@/constants/theme";
import {
  HERO_COPY,
  LISTINGS_SECTION_COPY,
  NIWA_SECTION_COPY,
  CONCEPT_SECTION_COPY,
} from "@/constants/copy";
import SplitText from "@/components/split-text";
import ListingGridSkeleton from "@/components/skeletons/listing-grid-skeleton";
import HeroSlideshow from "@/components/hero-slideshow";
import FeaturedListings from "./_components/featured-listings";

const FEATURED_COLUMNS = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

const HomePage = async () => {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const rawName = user?.email?.split("@")[0] ?? "";
  const eyebrow = user
    ? `${HERO_COPY.loggedIn.eyebrowPrefix}${rawName}${HERO_COPY.loggedIn.eyebrowSuffix}`
    : HERO_COPY.guest.eyebrow;
  const heroCopy = user ? HERO_COPY.loggedIn : HERO_COPY.guest;
  const secondaryHref = user ? ROUTES.DASHBOARD : "#concept";

  return (
    <div className="flex flex-col">
      <section className="hero-viewport relative overflow-hidden">
        <HeroSlideshow
          images={HERO_IMAGE_SRCS}
          alt={HERO_COPY.guest.headline}
        />

        <div className="pointer-events-none absolute inset-0 hero-scrim" />

        <div className="container relative mx-auto flex h-full flex-col justify-end px-4 pb-14 md:px-8 md:pb-24">
          <div className="max-w-2xl">
            <span className="block font-body text-[11px] uppercase tracking-[0.5em] text-washi-kinari/85">
              {eyebrow}
            </span>
            <h1 className="mt-6 font-display text-4xl leading-[1.15] tracking-[0.08em] text-washi-kinari md:text-6xl">
              <SplitText delaySeconds={0.25}>{heroCopy.headline}</SplitText>
            </h1>
            <p className="mt-8 max-w-md font-body text-base leading-relaxed text-washi-kinari/85">
              {heroCopy.body}
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button
                asChild
                className="rounded-none bg-primary px-8 py-6 font-body tracking-[0.25em] text-primary-foreground hover:bg-primary/90"
              >
                <Link href={ROUTES.LISTINGS}>{heroCopy.ctaPrimary}</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="rounded-none border-washi-kinari/70 bg-transparent px-8 py-6 font-body tracking-[0.25em] text-washi-kinari hover:bg-washi-kinari/10 hover:text-washi-kinari"
              >
                <Link href={secondaryHref}>{heroCopy.ctaSecondary}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="relative washi-texture py-28">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-14 grid gap-8 md:grid-cols-[auto_1fr] md:gap-16">
            <span className="font-display text-6xl leading-none text-primary">
              {LISTINGS_SECTION_COPY.label}
            </span>
            <div className="max-w-2xl space-y-5">
              <h2 className="font-display text-3xl tracking-wider text-foreground md:text-4xl">
                {LISTINGS_SECTION_COPY.headlineSegments.map((segment) => (
                  <span key={segment} className="whitespace-nowrap">
                    {segment}
                  </span>
                ))}
              </h2>
              <div className="ink-rule" />
              <p className="font-body text-base leading-relaxed text-muted-foreground">
                {LISTINGS_SECTION_COPY.body}
              </p>
            </div>
          </div>

          <Suspense
            fallback={
              <ListingGridSkeleton
                count={FEATURED_LISTING_COUNT}
                columnsClassName={FEATURED_COLUMNS}
              />
            }
          >
            <FeaturedListings />
          </Suspense>

          <div className="mt-14 text-center">
            <Button
              asChild
              variant="outline"
              className="rounded-none border-foreground/40 px-10 py-6 font-body tracking-[0.25em]"
            >
              <Link href={ROUTES.LISTINGS}>
                {LISTINGS_SECTION_COPY.allListingsCta}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="relative bg-card py-28">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
            <div className="space-y-4">
              <span className="block font-display text-6xl leading-none text-primary">
                {NIWA_SECTION_COPY.label}
              </span>
              <h2 className="font-display text-3xl tracking-wider text-foreground md:text-4xl">
                {NIWA_SECTION_COPY.headline}
              </h2>
            </div>
            <div className="md:border-l md:border-border md:pl-12">
              <p className="font-body text-base leading-relaxed text-muted-foreground">
                {NIWA_SECTION_COPY.body}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="concept" className="relative washi-texture-sumi py-32 md:py-40">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mx-auto max-w-3xl space-y-7 text-center">
            <h2 className="font-display text-3xl tracking-[0.1em] md:text-5xl">
              {CONCEPT_SECTION_COPY.headline}
            </h2>
            <div className="shu-rule mx-auto w-40" />
            <p className="font-body text-base leading-relaxed text-washi-kinari/80">
              {CONCEPT_SECTION_COPY.body}
            </p>
          </div>

          <div className="mt-28 space-y-28 md:mt-40 md:space-y-40">
            {CONCEPT_SECTION_COPY.essays.map((essay, index) => {
              const isReversed = index % 2 === 1;
              return (
                <article
                  key={essay.label}
                  className={`mx-auto flex max-w-5xl flex-col gap-8 md:items-start md:gap-20 ${
                    isReversed ? "md:flex-row-reverse" : "md:flex-row"
                  }`}
                >
                  <span className="shrink-0 font-display text-7xl leading-none text-washi-shu md:text-[9rem]">
                    {essay.label}
                  </span>
                  <div className="space-y-6 md:flex-1 md:pt-4">
                    <h3 className="font-display text-2xl leading-[1.6] tracking-[0.1em] text-washi-kinari md:text-3xl">
                      {essay.headline}
                    </h3>
                    <div className="shu-rule w-20" />
                    <div className="space-y-3 font-body text-base leading-[2.1] text-washi-kinari/80 md:text-[15px]">
                      {essay.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mx-auto mt-28 max-w-xl space-y-2 text-center md:mt-40">
            <div className="shu-rule mx-auto mb-10 w-16" />
            {CONCEPT_SECTION_COPY.closingLines.map((line) => (
              <p
                key={line}
                className="font-display text-lg leading-[1.9] tracking-[0.15em] text-washi-kinari md:text-xl"
              >
                {line}
              </p>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
