import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { createServerClient } from "@/lib/supabase/server";
import { getUserReservations } from "@/lib/supabase/database/reservations";
import { parseDateRange } from "@/lib/supabase/utils/date-range-parser";
import { asString } from "@/lib/narrow";
import { ROUTES } from "@/constants";
import { DASHBOARD_COPY } from "@/constants/copy";
import { DATE_FORMATS } from "@/constants/theme";
import SplitText from "@/components/split-text";
import ReservationCelebration from "@/components/reservation-celebration";
import EmptyReservations from "./_components/empty-reservations";
import ReservationCard from "./_components/reservation-card";

type Props = {
  searchParams: Promise<{ celebrated?: string }>;
};

const UserDashboardPage = async ({ searchParams }: Props) => {
  const { celebrated } = await searchParams;
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(ROUTES.LOGIN);
  }

  const showCelebration = celebrated === "1";

  const allReservations = await getUserReservations(user.id);
  const now = new Date();

  const upcomingReservations = allReservations.filter((reservation) => {
    const duration = asString(reservation.duration);
    const { endDate } = parseDateRange(duration);
    return endDate !== null && endDate > now;
  });

  const pastReservations = allReservations.filter((reservation) => {
    const duration = asString(reservation.duration);
    const { endDate } = parseDateRange(duration);
    return endDate !== null && endDate <= now;
  });

  const metadataName = asString(user.user_metadata?.full_name);
  const metadataAvatar = asString(user.user_metadata?.avatar_url);
  const displayName =
    metadataName ??
    user.email?.split("@")[0] ??
    DASHBOARD_COPY.profileGuestLabel;
  const email = user.email ?? "";
  const avatarUrl = metadataAvatar ?? "";
  const joinDate = user.created_at
    ? format(new Date(user.created_at), DATE_FORMATS.YEAR_MONTH)
    : "";

  return (
    <div>
      {showCelebration && <ReservationCelebration />}
      <section className="border-b border-border/50 washi-texture py-24 md:py-32">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid items-start gap-10 md:grid-cols-[auto_1fr] md:gap-20">
            <span className="font-display text-7xl leading-none text-primary md:text-[9rem]">
              {DASHBOARD_COPY.sectionLabel}
            </span>
            <div className="space-y-8 md:pt-4">
              <div className="space-y-5">
                <span className="block font-body text-[11px] uppercase tracking-[0.5em] text-muted-foreground">
                  {DASHBOARD_COPY.headline}
                </span>
                <h1 className="font-display text-4xl leading-[1.2] tracking-[0.08em] text-foreground md:text-5xl">
                  <SplitText delaySeconds={0.2}>{displayName}</SplitText>
                </h1>
                <div className="ink-rule w-24" />
                <p className="font-body text-base leading-relaxed text-muted-foreground">
                  {DASHBOARD_COPY.body}
                </p>
              </div>

              <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-8">
                <Avatar className="h-20 w-20 border border-border">
                  <AvatarImage src={avatarUrl} alt={displayName} />
                  <AvatarFallback className="bg-card font-display text-2xl text-primary">
                    {displayName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-body text-xs tracking-[0.15em] text-muted-foreground">
                  {email && <span>{email}</span>}
                  {joinDate && <span>{joinDate}</span>}
                </div>
              </div>

              <Button
                asChild
                variant="outline"
                className="rounded-none border-washi-sumi-sub/60 bg-transparent px-6 py-5 font-body tracking-[0.25em] hover:bg-washi-kasumi/40"
              >
                <Link href={ROUTES.HOST_DASHBOARD}>
                  <Plus className="mr-2 h-4 w-4" />
                  {DASHBOARD_COPY.hostDashboardLink}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <Tabs defaultValue="upcoming">
            <TabsList className="h-auto gap-0 rounded-none border-0 border-b border-border/50 bg-transparent p-0">
              <TabsTrigger
                value="upcoming"
                className="rounded-none border-0 border-b-2 border-transparent bg-transparent px-0 pb-4 pr-10 font-body text-sm tracking-[0.25em] text-muted-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none"
              >
                {DASHBOARD_COPY.tabUpcoming}
              </TabsTrigger>
              <TabsTrigger
                value="past"
                className="rounded-none border-0 border-b-2 border-transparent bg-transparent px-0 pb-4 pr-10 font-body text-sm tracking-[0.25em] text-muted-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none"
              >
                {DASHBOARD_COPY.tabPast}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming" className="mt-10 space-y-6">
              {upcomingReservations.length === 0 ? (
                <EmptyReservations type="upcoming" />
              ) : (
                <div className="space-y-6">
                  {upcomingReservations.map((reservation) => (
                    <ReservationCard
                      key={reservation.id}
                      reservation={reservation}
                      type="upcoming"
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="past" className="mt-10 space-y-6">
              {pastReservations.length === 0 ? (
                <EmptyReservations type="past" />
              ) : (
                <div className="space-y-6">
                  {pastReservations.map((reservation) => (
                    <ReservationCard
                      key={reservation.id}
                      reservation={reservation}
                      type="past"
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </div>
  );
};

export default UserDashboardPage;
