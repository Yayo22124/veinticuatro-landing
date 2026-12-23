import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";
import Image from "next/image";
import type { PlaceholderSpec } from "@/content/landing";
import { type LandingPhotoInfo, landingPhoto } from "@/content/landing-photos";
import { PhotoPlaceholder, RATIOS } from "./PhotoPlaceholder";

interface LandingPhotoProps {
  spec: PlaceholderSpec;
  /** `sizes` for the responsive image (how wide it is shown). */
  sizes: string;
  priority?: boolean;
  /** Use the photo's own proportions instead of the slot ratio. */
  natural?: boolean;
  /** Overrides the photo (numbered series). */
  photo?: LandingPhotoInfo | null;
  sx?: SxProps<Theme>;
  /** Styles of the inner layer that holds the image (parallax/zoom). */
  innerSx?: SxProps<Theme>;
  compact?: boolean;
  rounded?: boolean;
}

/**
 * The slot's photo (uploaded from the dashboard, or in public/landing) when it
 * exists, otherwise the editorial placeholder with the same proportions (so
 * the layout never jumps).
 */
export async function LandingPhoto({
  spec,
  sizes,
  priority = false,
  natural = false,
  photo,
  sx,
  innerSx,
  compact,
  rounded = true,
}: LandingPhotoProps) {
  const found = photo === undefined ? await landingPhoto(spec.photo) : photo;
  if (!found) return <PhotoPlaceholder {...spec} compact={compact} sx={sx} />;

  const aspectRatio = natural ? `${found.width} / ${found.height}` : RATIOS[spec.ratio];
  return (
    <Box
      sx={[
        {
          position: "relative",
          width: "100%",
          aspectRatio,
          overflow: "hidden",
          borderRadius: rounded ? 1 : 0,
          backgroundColor: "action.hover",
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box sx={[{ position: "absolute", inset: 0 }, ...(Array.isArray(innerSx) ? innerSx : [innerSx])]}>
        <Image
          src={found.src}
          alt={spec.alt ?? spec.label.replace(/^(Foto|Photo|Retrato|Portrait):\s*/, "")}
          fill
          sizes={sizes}
          preload={priority}
          fetchPriority={priority ? "high" : undefined}
          style={{ objectFit: "cover" }}
        />
      </Box>
    </Box>
  );
}
