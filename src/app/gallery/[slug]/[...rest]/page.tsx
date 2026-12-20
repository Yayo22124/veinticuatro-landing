import { notFound } from "next/navigation";

/** Deeper paths such as /gallery/slug/extra are never valid galleries. */
export default function GalleryNestedPage() {
  notFound();
}
