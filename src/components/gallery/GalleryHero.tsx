import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { getServerIntl } from "@/i18n/server";
import { formatGalleryTitle } from "@/lib/format";
import type { GalleryCoverUrls } from "@/lib/r2-service";

interface GalleryHeroProps {
  slug: string;
  covers: GalleryCoverUrls;
}

const CAPTION_SX = { letterSpacing: "0.24em", textTransform: "uppercase" } as const;

const CTA_SX = {
  borderRadius: 0,
  px: 3,
  py: 1.15,
  fontSize: "0.75rem",
  letterSpacing: "0.18em",
  textTransform: "uppercase",
} as const;

const coverImageSx = (animation: string, keyframes: object) => ({
  width: "100%",
  height: "100%",
  objectFit: "cover",
  objectPosition: "center",
  display: "block",
  animation,
  ...keyframes,
  "@media (prefers-reduced-motion: reduce)": { animation: "none" },
});

export async function GalleryHero({ slug, covers }: GalleryHeroProps) {
  if (!covers.mobileUrl || !covers.desktopUrl) {
    return null;
  }

  const intl = await getServerIntl();
  const title = formatGalleryTitle(slug);
  const brand = intl.formatMessage({ id: "home.brand" });

  const brandLabel = (
    <Typography variant="caption" color="text.secondary" sx={CAPTION_SX}>
      {brand}
    </Typography>
  );

  const titleBlock = (
    <>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ ...CAPTION_SX, display: "block", mb: { xs: 0.5, md: 0.25 } }}
      >
        {intl.formatMessage({ id: "gallery.collectionLabel" })}
      </Typography>
      <Typography
        variant="h4"
        component="p"
        sx={{ fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase" }}
      >
        {title}
      </Typography>
    </>
  );

  const cta = (
    <Button component="a" href="#gallery-content" variant="contained" sx={CTA_SX}>
      {intl.formatMessage({ id: "gallery.viewGallery" })}
    </Button>
  );

  return (
    <Box component="section" sx={{ backgroundColor: "background.paper" }}>
      {/* Desktop */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          height: "100dvh",
          minHeight: 580,
          px: { md: 3, lg: 4 },
          pt: { md: 3, lg: 4 },
        }}
      >
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            overflow: "hidden",
            backgroundColor: "action.hover",
          }}
        >
          <Box
            component="img"
            src={covers.desktopUrl}
            alt={title}
            fetchPriority="high"
            decoding="async"
            sx={coverImageSx("v24HeroZoom 900ms cubic-bezier(0.22, 1, 0.36, 1)", {
              "@keyframes v24HeroZoom": {
                from: { opacity: 0, transform: "scale(1.03)" },
                to: { opacity: 1, transform: "scale(1)" },
              },
            })}
          />
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center",
            py: 2.5,
            gap: 2,
          }}
        >
          {brandLabel}
          <Box sx={{ textAlign: "center" }}>{titleBlock}</Box>
          <Box sx={{ justifySelf: "end" }}>{cta}</Box>
        </Box>
      </Box>

      {/* Mobile */}
      <Box
        sx={{
          display: { xs: "flex", md: "none" },
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          minHeight: "100dvh",
          px: 2.5,
          py: 3,
          gap: 2.5,
        }}
      >
        {brandLabel}

        <Box
          sx={{
            width: "100%",
            maxWidth: 390,
            aspectRatio: "9 / 16",
            maxHeight: "64dvh",
            overflow: "hidden",
            backgroundColor: "action.hover",
          }}
        >
          <Box
            component="img"
            src={covers.mobileUrl}
            alt={title}
            fetchPriority="high"
            decoding="async"
            sx={coverImageSx("v24HeroFade 700ms cubic-bezier(0.22, 1, 0.36, 1)", {
              "@keyframes v24HeroFade": { from: { opacity: 0 }, to: { opacity: 1 } },
            })}
          />
        </Box>

        <Box sx={{ textAlign: "center", "& > p": { mb: 2 } }}>
          {titleBlock}
          {cta}
        </Box>
      </Box>
    </Box>
  );
}
