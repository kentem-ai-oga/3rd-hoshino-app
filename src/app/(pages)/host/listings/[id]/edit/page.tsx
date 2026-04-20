import { notFound, redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { getListingById } from "@/lib/supabase/database/listings";
import { ROUTES } from "@/constants";
import { HOST_FORM_COPY } from "@/constants/copy";
import SplitText from "@/components/split-text";
import EditListingForm from "./_components/edit-listing-form";

type Props = {
  params: Promise<{ id: string }>;
};

const fetchListing = async (id: string) => {
  try {
    return await getListingById(id);
  } catch {
    return null;
  }
};

const EditListingPage = async ({ params }: Props) => {
  const { id } = await params;

  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(ROUTES.LOGIN);
  }

  const result = await fetchListing(id);
  if (!result || !result.listing || result.listing.user_id !== user.id) {
    notFound();
  }

  const { listing } = result;

  return (
    <section className="washi-texture py-24 md:py-32">
      <div className="container mx-auto max-w-3xl px-4 md:px-6">
        <header className="mb-14 grid items-start gap-8 md:grid-cols-[auto_1fr] md:gap-16">
          <span className="font-display text-7xl leading-none text-primary md:text-[8rem]">
            {HOST_FORM_COPY.sectionLabelEdit}
          </span>
          <div className="space-y-5 md:pt-4">
            <span className="block font-body text-[11px] uppercase tracking-[0.5em] text-muted-foreground">
              {HOST_FORM_COPY.eyebrowEdit}
            </span>
            <h1 className="font-display text-3xl leading-[1.25] tracking-[0.08em] md:text-4xl">
              <SplitText delaySeconds={0.2}>
                {HOST_FORM_COPY.editHeadline}
              </SplitText>
            </h1>
            <div className="shu-rule w-24" />
          </div>
        </header>
        <EditListingForm listing={listing} />
      </div>
    </section>
  );
};

export default EditListingPage;
