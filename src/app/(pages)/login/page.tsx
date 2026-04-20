import { LOGIN_COPY } from "@/constants/copy";
import SplitText from "@/components/split-text";
import LoginButton from "./_components/login-button";

type Props = {
  searchParams: Promise<{ next?: string }>;
};

const LoginPage = async ({ searchParams }: Props) => {
  const { next } = await searchParams;

  return (
    <section className="grid min-h-[calc(100svh-4rem)] grid-cols-1 md:grid-cols-2">
      <div className="washi-texture-sumi relative flex min-h-[40vh] items-center justify-center overflow-hidden px-6 py-20 md:min-h-full">
        <div className="relative flex flex-col items-center gap-10 text-center">
          <span className="block font-display text-[8rem] leading-none text-washi-shu md:text-[12rem]">
            {LOGIN_COPY.sectionLabel}
          </span>
          <div className="shu-rule w-20" />
          <p className="max-w-xs font-display text-lg leading-relaxed tracking-[0.15em] text-washi-kinari/90 md:text-xl">
            <SplitText delaySeconds={0.2}>{LOGIN_COPY.headline}</SplitText>
          </p>
        </div>
      </div>

      <div className="washi-texture flex items-center justify-center px-6 py-16 md:px-12 md:py-24">
        <div className="w-full max-w-sm space-y-10">
          <div className="space-y-4">
            <span className="block font-body text-[11px] uppercase tracking-[0.5em] text-washi-sumi-sub">
              {LOGIN_COPY.eyebrow}
            </span>
            <h1 className="font-display text-3xl tracking-[0.1em] text-washi-sumi md:text-4xl">
              {LOGIN_COPY.subHeadline}
            </h1>
            <div className="ink-rule w-16" />
            <p className="font-body text-sm leading-relaxed text-washi-sumi/75">
              {LOGIN_COPY.body}
            </p>
          </div>

          <LoginButton nextPath={next ?? ""} />
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
