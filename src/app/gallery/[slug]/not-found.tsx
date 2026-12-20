import { GalleryAccessNotice } from "@/components/GalleryAccessNotice";

/** Unknown or invalid gallery slug (notFound() in page.tsx): same private notice. */
export default function GalleryNotFound() {
  return <GalleryAccessNotice />;
}
