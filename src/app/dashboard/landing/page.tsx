import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/dashboard/AdminShell";
import { LandingPhotosManager } from "@/components/dashboard/landing/LandingPhotosManager";
import { landingPhotos } from "@/content/landing-photos";
import { getServerIntl } from "@/i18n/server";
import { getAdminToken, isAdminApiConfigured } from "@/lib/admin-api";

export async function generateMetadata(): Promise<Metadata> {
  const intl = await getServerIntl();
  return {
    title: intl.formatMessage({ id: "dash.meta.landing" }),
    robots: { index: false, follow: false },
  };
}

export default async function LandingPhotosPage() {
  if (!(await getAdminToken())) {
    redirect("/dashboard/login");
  }
  return (
    <AdminShell>
      <LandingPhotosManager photos={await landingPhotos()} editable={isAdminApiConfigured()} />
    </AdminShell>
  );
}
