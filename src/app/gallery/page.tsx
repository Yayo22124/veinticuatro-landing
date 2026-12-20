import type { Metadata } from "next";
import { GalleryAccessNotice } from "@/components/GalleryAccessNotice";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/** /gallery without a slug: private-delivery notice. */
export default function GalleryIndexPage() {
  return <GalleryAccessNotice />;
}
