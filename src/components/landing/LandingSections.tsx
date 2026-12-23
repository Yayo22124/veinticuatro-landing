import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import InstagramIcon from "@mui/icons-material/Instagram";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { CSSProperties, ReactNode } from "react";
import { type FinishId, type LandingContent, type PlaceholderSpec, whatsappLink } from "@/content/landing";
import { landingSeries } from "@/content/landing-photos";
import { STUDIO_SOCIAL_LINKS } from "@/lib/studio";
import { LandingPhoto } from "./LandingPhoto";
import { MatColorPicker } from "./MatColorPicker";
import { HorizontalGallery, MOTION_OK, Reveal, ScrollScene, ScrollStrip, Typewriter } from "./motion";
import { PhotoPlaceholder } from "./PhotoPlaceholder";
import { DISPLAY_FONT, MONO_FONT, OVERLINE_SX, SectionHeading } from "./SectionHeading";

const SECTION_PY = { xs: 9, md: 14 };

/** Portfolio: photos in the pinned horizontal pan; the rest are in a sideways row. */
const PINNED_PHOTOS = 4;

const PILL_BUTTON_SX = { borderRadius: 999, px: 3, py: 1.25 } as const;

interface SectionProps {
  c: LandingContent;
}

// --------------------------------------------------------------------- hero

// Keyframes live in landing.css (imported by the page).
const wordIn = "landing-word-in";
const fadeUp = "landing-fade-up";
const unveil = "landing-unveil";

/** Headline whose words rise from a mask, one after another. */
function RisingWords({ text, delay = 0, italic = false }: { text: string; delay?: number; italic?: boolean }) {
  return text.split(" ").map((word, i) => (
    <Box key={`${word}-${i}`} component="span" sx={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", pb: "0.08em", mb: "-0.08em" }}>
      <Box
        component="span"
        sx={{
          display: "inline-block",
          fontStyle: italic ? "italic" : "normal",
          [MOTION_OK]: { animation: `${wordIn} 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) both`, animationDelay: `${delay + i * 0.07}s` },
        }}
      >
        {word}
        {"\u00a0"}
      </Box>
    </Box>
  ));
}

const enter = (delay: number) => ({ [MOTION_OK]: { animation: `${fadeUp} 1s cubic-bezier(0.2, 0.7, 0.2, 1) ${delay}s both` } });

export function HeroSection({ c }: SectionProps) {
  const [main, second, third] = c.hero.images;
  const headlineWords = c.hero.headline.split(" ").length;
  return (
    <Box component="section" aria-labelledby="hero-title" sx={{ pt: { xs: 4, md: 7 }, pb: { xs: 8, md: 12 }, overflow: "hidden" }}>
      <Container maxWidth="lg">
        {/* The keyword-rich kicker is the page's single <h1> (SEO); the big
            headline below is presentational. */}
        <Typography id="hero-title" component="h1" sx={{ ...OVERLINE_SX, color: "var(--landing-accent)", fontWeight: 400, lineHeight: 1.6 }}>
          <Typewriter text={c.hero.overline} speed={35} />
        </Typography>
        <Typography
          component="p"
          sx={{
            mt: 2.5,
            fontFamily: DISPLAY_FONT,
            fontWeight: 400,
            fontSize: { xs: "3rem", sm: "4.5rem", md: "6.25rem", lg: "7rem" },
            lineHeight: 0.98,
            letterSpacing: "-0.035em",
            maxWidth: 1080,
          }}
        >
          <RisingWords text={c.hero.headline} delay={0.1} />
          {/* The studio's line: its second half is typed in italics. */}
          <Box component="span" sx={{ display: "block", fontStyle: "italic", color: "var(--landing-accent)" }}>
            <Typewriter text={c.hero.headlineAccent} delay={0.5 + headlineWords * 0.07} speed={70} keepCaret />
          </Box>
        </Typography>

        <Box
          sx={{
            mt: { xs: 5, md: 7 },
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "0.8fr 1.2fr" },
            gap: { xs: 6, md: 8 },
            alignItems: "end",
          }}
        >
          <Box sx={enter(0.5)}>
            <Typography sx={{ maxWidth: 460, fontSize: { xs: "1.0625rem", md: "1.125rem" }, lineHeight: 1.65, color: "text.secondary" }}>
              {c.hero.subtitle}
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 4 }}>
              <Button
                component="a"
                href={c.quoteLink}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                size="large"
                startIcon={<WhatsAppIcon />}
                sx={PILL_BUTTON_SX}
              >
                {c.hero.primaryCta}
              </Button>
              <Button component="a" href="#servicios" variant="outlined" color="inherit" size="large" sx={{ ...PILL_BUTTON_SX, borderColor: "divider" }}>
                {c.hero.secondaryCta}
              </Button>
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 4, letterSpacing: "0.08em" }}>
              {c.region}
            </Typography>
          </Box>

          {/* Collage: each photo drifts at its own speed while the page scrolls. */}
          <ScrollScene mode="view" sx={{ position: "relative", display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: { xs: 1.5, sm: 2.5 }, alignItems: "start" }}>
            <Box sx={{ [MOTION_OK]: { animation: `${unveil} 1.4s cubic-bezier(0.7, 0, 0.2, 1) 0.25s both` } }}>
              <LandingPhoto
                spec={main!}
                sizes="(min-width: 900px) 34vw, 56vw"
                priority
                innerSx={{ inset: "-6% 0", [MOTION_OK]: { transform: "translate3d(0, calc((var(--p) - 0.5) * -10%), 0) scale(1.04)" } }}
              />
            </Box>
            <Stack spacing={{ xs: 1.5, sm: 2.5 }} sx={{ pt: { xs: 6, md: 10 }, [MOTION_OK]: { transform: "translate3d(0, calc((var(--p) - 0.5) * -90px), 0)" } }}>
              <Box sx={enter(0.6)}>
                <LandingPhoto spec={second!} sizes="(min-width: 900px) 26vw, 42vw" priority />
              </Box>
              <Box sx={enter(0.75)}>
                <LandingPhoto spec={third!} sizes="(min-width: 900px) 26vw, 42vw" />
              </Box>
            </Stack>
          </ScrollScene>
        </Box>
      </Container>
    </Box>
  );
}

// ------------------------------------------------------------------ marquee

type MarqueeStyle = "serif" | "italic" | "outline";
const MARQUEE_STYLES: MarqueeStyle[] = ["serif", "italic", "outline"];

const MARQUEE_WORD_SX: Record<MarqueeStyle, object> = {
  serif: {},
  italic: { fontStyle: "italic", color: "var(--landing-accent)" },
  outline: {},
};

/** Two ticker bands, like the logo strips on brand sites. */
export function MarqueeBand({ c }: SectionProps) {
  // Each half of a track repeats the words twice so it is always wider than
  // the screen; the track slides by half its width to loop seamlessly.
  const words = [...c.marquee, ...c.marquee];
  const big = (hidden: boolean) => (
    <Stack direction="row" aria-hidden={hidden || undefined} sx={{ flexShrink: 0, alignItems: "center" }}>
      {words.map((word, i) => {
        const style = MARQUEE_STYLES[i % MARQUEE_STYLES.length]!;
        return (
          <Stack key={`${word}-${i}`} direction="row" sx={{ alignItems: "center" }}>
            <Typography
              component="span"
              className={style === "outline" ? "landing-marquee-outline" : undefined}
              sx={{
                fontFamily: DISPLAY_FONT,
                fontSize: { xs: "2.5rem", md: "4.5rem" },
                lineHeight: 1.15,
                letterSpacing: "-0.02em",
                px: { xs: 2.5, md: 4 },
                whiteSpace: "nowrap",
                ...MARQUEE_WORD_SX[style],
              }}
            >
              {word}
            </Typography>
            <Box component="span" aria-hidden sx={{ color: "var(--landing-accent)", fontSize: { xs: "1rem", md: "1.5rem" } }}>
              ✦
            </Box>
          </Stack>
        );
      })}
    </Stack>
  );
  const small = (hidden: boolean) => (
    <Stack direction="row" aria-hidden={hidden || undefined} sx={{ flexShrink: 0, alignItems: "center" }}>
      {Array.from({ length: 6 }, (_, i) => (
        <Typography
          key={i}
          component="span"
          sx={{ fontFamily: MONO_FONT, fontSize: { xs: "0.75rem", md: "0.8125rem" }, letterSpacing: "0.2em", textTransform: "uppercase", color: "text.secondary", px: 3, whiteSpace: "nowrap" }}
        >
          {c.hero.headline} {c.hero.headlineAccent} <Box component="span" sx={{ color: "var(--landing-accent)", pl: 3 }}>●</Box>
        </Typography>
      ))}
    </Stack>
  );
  return (
    <Box sx={{ borderTop: "1px solid", borderBottom: "1px solid", borderColor: "divider", py: { xs: 2, md: 3 } }}>
      <Box className="landing-marquee">
        <Box className="landing-marquee-track" style={{ "--marquee-duration": "45s" } as CSSProperties}>
          {big(false)}
          {big(true)}
        </Box>
      </Box>
      <Box className="landing-marquee" sx={{ mt: { xs: 1, md: 1.5 } }} aria-hidden>
        <Box className="landing-marquee-track" data-reverse="true" style={{ "--marquee-duration": "60s" } as CSSProperties}>
          {small(false)}
          {small(true)}
        </Box>
      </Box>
    </Box>
  );
}

// ----------------------------------------------------------------- showcase

/**
 * Text typed by the scroll: letter i shows once var(--t) × n passes i (CSS in
 * landing.css). Words never break; screen readers get the plain text.
 */
function ScrollTyped({ text, accent }: { text: string; accent?: string }) {
  const parts = [
    ...text.split(" ").map((w) => ({ w, accent: false })),
    ...(accent ? accent.split(" ").map((w) => ({ w, accent: true })) : []),
  ];
  const n = parts.reduce((sum, p) => sum + p.w.length + 1, 0);
  let i = 0;
  return (
    <>
      <Box component="span" sx={visuallyHidden}>{accent ? `${text} ${accent}` : text}</Box>
      <Box component="span" aria-hidden className="landing-scroll-type" style={{ "--n": n } as CSSProperties}>
        {parts.map((part, k) => (
          <Box
            key={k}
            component="span"
            sx={{
              display: "inline-block",
              whiteSpace: "pre",
              ...(part.accent && { fontStyle: "italic", color: "#E7B597" }),
            }}
          >
            {[...`${part.w} `].map((ch, j) => (
              <span key={j} style={{ "--i": i++ } as CSSProperties}>
                {ch}
              </span>
            ))}
          </Box>
        ))}
      </Box>
    </>
  );
}

const visuallyHidden = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
} as const;

/**
 * Sticky stage: the photo starts as a framed card and opens to full screen as
 * the page scrolls; then the statement fades in over it.
 */
export function ShowcaseSection({ c }: SectionProps) {
  const { showcase } = c;
  return (
    <ScrollScene
      mode="sticky"
      component="section"
      aria-label={c.sectionLabels.showcase}
      sx={{
        position: "relative",
        // e: how open the frame is (0 → 1 over the first 40 % of the scroll).
        "--e": "clamp(0, calc(var(--p) / 0.4), 1)",
        // t: the statement types in while the photo finishes opening.
        "--t": "clamp(0, calc((var(--p) - 0.3) / 0.45), 1)",
        "--ix": { xs: "6%", md: "22%" },
        "--iy": { xs: "16%", md: "14%" },
      }}
      // Height (and reduced motion) live in landing.css (.landing-showcase).
      className="landing-showcase"
    >
      {/* Sticky in every mode: with reduced motion the section is only one screen tall, so it never sticks. */}
      <Box sx={{ position: "sticky", top: 0, height: "100dvh", overflow: "hidden" }}>
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            clipPath:
              "inset(calc((1 - var(--e)) * var(--iy)) calc((1 - var(--e)) * var(--ix)) round calc((1 - var(--e)) * 24px))",
            willChange: "clip-path",
          }}
        >
          <LandingPhoto
            spec={showcase.image}
            sizes="100vw"
            rounded={false}
            sx={{ height: "100%", aspectRatio: "auto" }}
            innerSx={{ transform: "scale(calc(1.16 - 0.16 * var(--e)))", transformOrigin: "center", willChange: "transform" }}
          />
          <Box
            aria-hidden
            sx={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.62) 100%)", opacity: "var(--t)" }}
          />
        </Box>

        {/* Kicker visible while the frame is closed. */}
        <Typography
          sx={{
            ...OVERLINE_SX,
            position: "absolute",
            top: { xs: 88, md: 104 },
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: "calc(1 - var(--e))",
          }}
        >
          {showcase.overline}
        </Typography>

        <Container
          maxWidth="lg"
          sx={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: { xs: 48, md: 72 },
            color: "#F5F5F5",
          }}
        >
          <Typography component="h2" sx={{ fontFamily: DISPLAY_FONT, fontWeight: 400, fontSize: { xs: "2.25rem", sm: "3.5rem", md: "4.75rem" }, lineHeight: 1.02, letterSpacing: "-0.03em", maxWidth: 900 }}>
            <ScrollTyped text={showcase.title} accent={showcase.titleAccent} />
          </Typography>
          <Typography
            sx={{
              mt: 2,
              maxWidth: 520,
              color: "rgba(245,245,245,0.8)",
              fontSize: { md: "1.125rem" },
              lineHeight: 1.6,
              opacity: "clamp(0, calc(var(--t) * 3 - 2), 1)",
              transform: "translate3d(0, calc((1 - var(--t)) * 24px), 0)",
            }}
          >
            {showcase.text}
          </Typography>
        </Container>
      </Box>
    </ScrollScene>
  );
}

// ----------------------------------------------------------------- services

function IncludesList({ items }: { items: string[] }) {
  return (
    <Box component="ul" sx={{ m: 0, mt: 2.5, p: 0, listStyle: "none" }}>
      {items.map((item) => (
        <Box
          component="li"
          key={item}
          sx={{ display: "flex", gap: 1.5, py: 1.25, borderTop: "1px solid", borderColor: "divider", color: "text.secondary", lineHeight: 1.55 }}
        >
          <Box component="span" aria-hidden sx={{ mt: "0.6em", width: 6, height: 6, borderRadius: "50%", backgroundColor: "text.primary", flexShrink: 0 }} />
          {item}
        </Box>
      ))}
    </Box>
  );
}

function Tags({ tags }: { tags: string[] }) {
  return (
    <Stack direction="row" sx={{ mt: 2, flexWrap: "wrap", gap: 1 }}>
      {tags.map((tag) => (
        <Box
          key={tag}
          component="span"
          sx={{ px: 1.25, py: 0.5, border: "1px solid", borderColor: "divider", borderRadius: 999, fontSize: "0.75rem", color: "text.secondary" }}
        >
          {tag}
        </Box>
      ))}
    </Stack>
  );
}

function PriceTag({ price, note }: { price?: string; note?: string }) {
  if (!price && !note) return null;
  return (
    <Box sx={{ mt: 3 }}>
      {price && (
        <Typography sx={{ fontFamily: DISPLAY_FONT, fontSize: { xs: "2rem", md: "2.5rem" }, lineHeight: 1 }}>{price}</Typography>
      )}
      {note && <Typography sx={{ mt: price ? 0.75 : 0, fontSize: "0.875rem", color: "text.secondary" }}>{note}</Typography>}
    </Box>
  );
}

/** Photo whose image drifts slightly inside its frame while scrolling. */
function ParallaxPhoto({ spec, sizes }: { spec: PlaceholderSpec; sizes: string }) {
  return (
    <ScrollScene mode="view">
      <LandingPhoto
        spec={spec}
        sizes={sizes}
        innerSx={{ inset: "-7% 0", [MOTION_OK]: { transform: "translate3d(0, calc((var(--p) - 0.5) * -12%), 0)" } }}
      />
    </ScrollScene>
  );
}

export function ServicesSection({ c }: SectionProps) {
  const [event, ...others] = c.services.items;
  return (
    <Box component="section" id="servicios" aria-label={c.sectionLabels.services} sx={{ py: SECTION_PY, scrollMarginTop: 72 }}>
      <Container maxWidth="lg">
        <Reveal>
          <SectionHeading overline={c.services.overline} title={c.services.title} intro={c.services.intro} />
        </Reveal>

        {event && (
          <Box
            component="article"
            id={event.id}
            sx={{
              mt: { xs: 6, md: 8 },
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1.25fr 1fr" },
              gap: { xs: 3, md: 6 },
              alignItems: "start",
            }}
          >
            <Reveal>
              <ParallaxPhoto spec={event.image} sizes="(min-width: 900px) 55vw, 100vw" />
            </Reveal>
            <Reveal delay={0.1}>
              <Typography sx={{ ...OVERLINE_SX, letterSpacing: "0.12em" }}>{event.number} · {c.services.mainPackage}</Typography>
              <Typography component="h3" sx={{ mt: 1, fontFamily: DISPLAY_FONT, fontSize: { xs: "1.875rem", md: "2.25rem" }, lineHeight: 1.1 }}>
                {event.title}
              </Typography>
              <Typography sx={{ mt: 1.5, color: "text.secondary", lineHeight: 1.65 }}>{event.description}</Typography>
              {event.includes && <IncludesList items={event.includes} />}
              <Stack direction="row" sx={{ mt: 1, alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
                <PriceTag price={event.price} note={event.priceNote} />
                <Button
                  component="a"
                  href={whatsappLink(c.services.bookMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  startIcon={<WhatsAppIcon />}
                  sx={PILL_BUTTON_SX}
                >
                  {c.services.bookCta}
                </Button>
              </Stack>
            </Reveal>
          </Box>
        )}

        {others.map((service) => (
          <Box
            component="article"
            key={service.id}
            id={service.id}
            sx={{
              mt: { xs: 8, md: 10 },
              pt: { xs: 6, md: 8 },
              borderTop: "1px solid",
              borderColor: "divider",
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1.25fr" },
              gap: { xs: 3, md: 6 },
              alignItems: "center",
            }}
          >
            <Reveal sx={{ order: { xs: 2, md: 1 } }}>
              <Typography sx={{ ...OVERLINE_SX, letterSpacing: "0.12em" }}>{service.number}</Typography>
              <Typography component="h3" sx={{ mt: 1, fontFamily: DISPLAY_FONT, fontSize: { xs: "1.875rem", md: "2.25rem" }, lineHeight: 1.1 }}>
                {service.title}
              </Typography>
              <Typography sx={{ mt: 1.5, color: "text.secondary", lineHeight: 1.65 }}>{service.description}</Typography>
              <Tags tags={service.tags} />
              {service.includes && <IncludesList items={service.includes} />}
              <PriceTag price={service.price} note={service.priceNote} />
            </Reveal>
            <Reveal delay={0.1} sx={{ order: { xs: 1, md: 2 }, maxWidth: { md: 440 }, justifySelf: { md: "end" }, width: "100%" }}>
              <ParallaxPhoto spec={service.image} sizes="(min-width: 900px) 440px, 100vw" />
            </Reveal>
          </Box>
        ))}
      </Container>
    </Box>
  );
}

// ---------------------------------------------------------------- portfolio

export async function PortfolioSection({ c }: SectionProps) {
  const { portfolio } = c;
  const series = await Promise.all(portfolio.collections.map((collection) => landingSeries(collection.id)));
  return (
    <Box component="section" id="portafolio" aria-label={c.sectionLabels.portfolio} sx={{ pt: SECTION_PY, scrollMarginTop: 72 }}>
      <Container maxWidth="lg">
        <Reveal>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { sm: "flex-end" } }}>
            <SectionHeading overline={portfolio.overline} title={portfolio.title} intro={portfolio.intro} />
            <Button
              component="a"
              href={STUDIO_SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              color="inherit"
              endIcon={<ArrowOutwardIcon fontSize="small" />}
              sx={{ alignSelf: { xs: "flex-start", sm: "auto" }, color: "text.secondary", flexShrink: 0 }}
            >
              {portfolio.instagramCta}
            </Button>
          </Stack>
        </Reveal>
      </Container>

      {portfolio.collections.map((collection, index) => {
        const photos = series[index]!;
        // Only the first photos pin the page; the rest go in a sideways row.
        const pinned = photos.slice(0, PINNED_PHOTOS);
        const rest = photos.slice(PINNED_PHOTOS);
        const count = photos.length || collection.placeholders.length;
        const frameHeight = { xs: "min(56vh, 460px)", md: "min(64vh, 680px)" };
        return (
          <Box key={collection.id}>
            <HorizontalGallery
              label={collection.title}
              header={
                <Container maxWidth="lg">
                  <Stack direction="row" sx={{ alignItems: "flex-end", justifyContent: "space-between", gap: 3 }}>
                    <Box>
                      <Typography component="h3" sx={{ fontFamily: DISPLAY_FONT, fontWeight: 400, fontStyle: "italic", fontSize: { xs: "2.5rem", md: "4rem" }, lineHeight: 1, letterSpacing: "-0.03em" }}>
                        <Typewriter text={collection.title} speed={80} />
                      </Typography>
                      <Typography sx={{ mt: 1.5, color: "text.secondary", maxWidth: 440 }}>{collection.text}</Typography>
                    </Box>
                    <Stack sx={{ alignItems: "flex-end", flexShrink: 0 }}>
                      <Typography sx={{ fontFamily: MONO_FONT, fontSize: { xs: "1.25rem", md: "1.5rem" }, color: "var(--landing-accent)" }}>
                        {String(count).padStart(2, "0")}
                      </Typography>
                      <Typography sx={{ ...OVERLINE_SX, mt: 0.5 }}>{portfolio.scrollHint} →</Typography>
                    </Stack>
                  </Stack>
                </Container>
              }
            >
              {photos.length > 0
                ? pinned.map((photo, i) => (
                    <Box key={photo.slot} sx={{ height: frameHeight, flexShrink: 0 }}>
                      <LandingPhoto
                        spec={{ label: `${collection.title} · ${i + 1}`, ratio: "3:2", tone: "stone" }}
                        photo={photo}
                        natural
                        sizes="(min-width: 900px) 50vw, 85vw"
                        sx={{ height: "100%", width: "auto" }}
                      />
                    </Box>
                  ))
                : collection.placeholders.map((spec, i) => (
                    <Box key={i} sx={{ height: frameHeight, flexShrink: 0, aspectRatio: spec.ratio.replace(":", " / ") }}>
                      <PhotoPlaceholder {...spec} sx={{ height: "100%" }} />
                    </Box>
                  ))}
            </HorizontalGallery>
            {rest.length > 0 && (
              <ScrollStrip
                label={`${collection.title} · ${portfolio.more.title}`}
                previousLabel={portfolio.more.previous}
                nextLabel={portfolio.more.next}
                header={
                  <>
                    <Typography component="h4" sx={{ fontFamily: DISPLAY_FONT, fontStyle: "italic", fontSize: { xs: "1.5rem", md: "2rem" }, lineHeight: 1.1 }}>
                      {portfolio.more.title}
                    </Typography>
                    <Typography sx={{ ...OVERLINE_SX, mt: 0.75 }}>{portfolio.more.hint} →</Typography>
                  </>
                }
              >
                {rest.map((photo, i) => (
                  <Box key={photo.slot} sx={{ height: { xs: "min(42vh, 320px)", md: "min(46vh, 420px)" } }}>
                    <LandingPhoto
                      spec={{ label: `${collection.title} · ${PINNED_PHOTOS + i + 1}`, ratio: "3:2", tone: "stone" }}
                      photo={photo}
                      natural
                      sizes="(min-width: 900px) 32vw, 70vw"
                      sx={{ height: "100%", width: "auto" }}
                    />
                  </Box>
                ))}
              </ScrollStrip>
            )}
          </Box>
        );
      })}
    </Box>
  );
}

// ----------------------------------------------------------------- delivery

export async function DeliverySection({ c }: SectionProps) {
  // The gallery mock shows real work when there is some.
  const thumbs = [...(await landingSeries("preboda")), ...(await landingSeries("xv"))].slice(0, 6);
  return (
    <Box component="section" aria-label={c.sectionLabels.delivery} sx={{ py: SECTION_PY, backgroundColor: "#121212", color: "#F5F5F5", ".dark &": { backgroundColor: "#161616", borderTop: "1px solid", borderBottom: "1px solid", borderColor: "divider" } }}>
      <Container maxWidth="lg">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: { xs: 6, md: 10 }, alignItems: "center" }}>
          <Reveal>
            <SectionHeading overline={c.delivery.overline} title={c.delivery.title} intro={c.delivery.intro} invert />
            <Stack spacing={3} sx={{ mt: 5 }}>
              {c.delivery.features.map((feature, index) => (
                <Stack key={feature.title} direction="row" spacing={2.5}>
                  <Typography sx={{ fontFamily: DISPLAY_FONT, fontSize: "1.25rem", color: "rgba(245,245,245,0.45)", minWidth: 24 }}>
                    {index + 1}
                  </Typography>
                  <Box>
                    <Typography component="h3" sx={{ fontWeight: 500 }}>{feature.title}</Typography>
                    <Typography sx={{ mt: 0.5, color: "rgba(245,245,245,0.68)", lineHeight: 1.6 }}>{feature.text}</Typography>
                  </Box>
                </Stack>
              ))}
            </Stack>
          </Reveal>

          <Reveal delay={0.1}>
            {/* Mock of the private gallery (decorative) */}
            <Box aria-hidden sx={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: 2, overflow: "hidden", backgroundColor: "#1A1A1A" }}>
              <Stack direction="row" spacing={1} sx={{ px: 2, py: 1.5, borderBottom: "1px solid rgba(255,255,255,0.08)", alignItems: "center" }}>
                {[0, 1, 2].map((dot) => (
                  <Box key={dot} sx={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.18)" }} />
                ))}
                <Box sx={{ ml: 1.5, px: 1.5, py: 0.5, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.06)", fontSize: "0.75rem", color: "rgba(245,245,245,0.7)" }}>
                  {c.delivery.mockUrl}
                </Box>
              </Stack>
              <Box sx={{ p: { xs: 1.5, sm: 2 }, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: { xs: 1, sm: 1.5 } }}>
                {(["sand", "stone", "sage", "dusk", "stone", "sand"] as const).map((tone, i) => (
                  <LandingPhoto
                    key={i}
                    spec={{ label: i === 0 ? "Preview 3:2" : "", ratio: "3:2", tone, alt: "" }}
                    photo={thumbs[i] ?? null}
                    sizes="(min-width: 900px) 160px, 30vw"
                    compact
                  />
                ))}
              </Box>
            </Box>

            <Box sx={{ mt: 3, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 2 }}>
              {c.delivery.extensions.map((ext, i) => (
                <Box key={ext.period} sx={{ p: { xs: 2, sm: 2.5 }, borderLeft: i === 0 ? "none" : "1px solid rgba(255,255,255,0.12)" }}>
                  <Typography sx={{ fontSize: "0.6875rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(245,245,245,0.5)" }}>
                    {ext.label}
                  </Typography>
                  <Typography sx={{ mt: 0.75, fontFamily: DISPLAY_FONT, fontSize: { xs: "1.25rem", sm: "1.5rem" } }}>{ext.period}</Typography>
                  <Typography sx={{ mt: 0.25, fontSize: "0.875rem", color: "rgba(245,245,245,0.72)" }}>{ext.price}</Typography>
                </Box>
              ))}
            </Box>
            <Typography sx={{ mt: 1.5, fontSize: "0.75rem", color: "rgba(245,245,245,0.5)" }}>
              {c.delivery.storageNote}
            </Typography>
          </Reveal>
        </Box>
      </Container>
    </Box>
  );
}

// ---------------------------------------------------------------- photobook

export function PhotobookSection({ c }: SectionProps) {
  return (
    <Box component="section" id="fotolibro" aria-label={c.sectionLabels.photobook} sx={{ py: SECTION_PY, scrollMarginTop: 72 }}>
      <Container maxWidth="lg">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.2fr 1fr" }, gap: { xs: 5, md: 8 }, alignItems: "center" }}>
          <Reveal>
            <Box sx={{ p: { xs: 1, sm: 1.5 }, backgroundColor: "background.paper", border: "1px solid", borderColor: "divider", boxShadow: "0 24px 50px -30px rgba(18,18,18,0.4)", position: "relative" }}>
              <LandingPhoto spec={c.photobook.image} sizes="(min-width: 900px) 55vw, 100vw" />
              {/* book spine */}
              <Box aria-hidden sx={{ position: "absolute", top: { xs: 8, sm: 12 }, bottom: { xs: 8, sm: 12 }, left: "50%", width: "1px", backgroundColor: "rgba(18,18,18,0.18)" }} />
            </Box>
          </Reveal>

          <Reveal delay={0.1}>
            <SectionHeading overline={c.photobook.overline} title={c.photobook.title} intro={c.photobook.intro} />
            <Typography sx={{ mt: 3, fontFamily: DISPLAY_FONT, fontSize: { xs: "2rem", md: "2.5rem" }, lineHeight: 1 }}>
              {c.photobook.price}
            </Typography>
            <Typography sx={{ mt: 1, fontSize: "0.875rem", color: "text.secondary" }}>{c.photobook.shipping}</Typography>
            <Box component="dl" sx={{ m: 0, mt: 3 }}>
              {c.photobook.specs.map((spec) => (
                <Box key={spec.label} sx={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: 2, py: 1.25, borderTop: "1px solid", borderColor: "divider" }}>
                  <Box component="dt" sx={{ fontSize: "0.875rem", fontWeight: 500 }}>{spec.label}</Box>
                  <Box component="dd" sx={{ m: 0, fontSize: "0.875rem", color: "text.secondary" }}>{spec.value}</Box>
                </Box>
              ))}
            </Box>
            <Typography component="h3" sx={{ ...OVERLINE_SX, mt: 4 }}>
              {c.photobook.stepsTitle}
            </Typography>
            <Box component="ol" sx={{ m: 0, mt: 1.5, pl: 2.5, color: "text.secondary", "& li": { py: 0.5, lineHeight: 1.55 } }}>
              {c.photobook.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </Box>
            <Button
              component="a"
              href={whatsappLink(c.photobook.ctaMessage)}
              target="_blank"
              rel="noopener noreferrer"
              variant="outlined"
              color="inherit"
              sx={{ ...PILL_BUTTON_SX, mt: 4, borderColor: "divider" }}
            >
              {c.photobook.cta}
            </Button>
          </Reveal>
        </Box>
      </Container>
    </Box>
  );
}

// ------------------------------------------------------------------- prints

const FRAME_STYLES: Record<FinishId, (content: ReactNode) => ReactNode> = {
  canvas: (content) => (
    <Box sx={{ boxShadow: "6px 8px 0 -2px rgba(18,18,18,0.12), 0 18px 40px -24px rgba(18,18,18,0.35)" }}>{content}</Box>
  ),
  ingles: (content) => (
    <Box sx={{ p: { xs: "5px", sm: "8px" }, backgroundColor: "#2B2A28", boxShadow: "0 18px 40px -24px rgba(18,18,18,0.45)" }}>{content}</Box>
  ),
  // The mat color comes from --mat (MatColorPicker); the bevel keeps dark mats apart from the frame.
  mariaLuisa: (content) => (
    <Box sx={{ p: { xs: "4px", sm: "6px" }, backgroundColor: "#1A1918", boxShadow: "0 18px 40px -24px rgba(18,18,18,0.45)" }}>
      <Box
        sx={{
          p: { xs: "8px", sm: "14px" },
          backgroundColor: "var(--mat, #F4F1EA)",
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08), inset 0 1px 4px rgba(0,0,0,0.25)",
          transition: "background-color 0.45s ease",
        }}
      >
        <Box sx={{ boxShadow: "0 0 0 1px rgba(0,0,0,0.18)" }}>{content}</Box>
      </Box>
    </Box>
  ),
};

export function PrintsSection({ c }: SectionProps) {
  const { prints } = c;
  const maxEdge = Math.max(...prints.sizes.map((s) => s.longEdge));
  const tones = ["sage", "sand", "stone"] as const;
  const finishCard = (finish: LandingContent["prints"]["finishes"][number], tone: PlaceholderSpec["tone"]) => (
    <>
      <Box sx={{ px: { xs: 4, sm: 1, md: 3 } }} aria-hidden>
        {FRAME_STYLES[finish.id](
          <LandingPhoto spec={{ ...prints.image, tone, alt: "" }} sizes="(min-width: 900px) 300px, 80vw" compact rounded={false} />,
        )}
      </Box>
      <Typography component="h3" sx={{ mt: 3, fontFamily: DISPLAY_FONT, fontSize: "1.5rem" }}>{finish.name}</Typography>
      <Typography sx={{ ...OVERLINE_SX, mt: 0.5 }}>{finish.detail}</Typography>
      <Typography sx={{ mt: 1, color: "text.secondary", fontSize: "0.9375rem", lineHeight: 1.6 }}>{finish.text}</Typography>
    </>
  );
  return (
    <Box component="section" id="impresos" aria-label={c.sectionLabels.prints} sx={{ py: SECTION_PY, backgroundColor: "background.paper", borderTop: "1px solid", borderColor: "divider", scrollMarginTop: 72 }}>
      <Container maxWidth="lg">
        <Reveal>
          <SectionHeading overline={prints.overline} title={prints.title} intro={prints.intro} />
        </Reveal>

        {/* The three finishes, side by side */}
        <Box sx={{ mt: { xs: 6, md: 8 }, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: { xs: 5, sm: 3, md: 5 } }}>
          {prints.finishes.map((finish, i) => (
            <Reveal key={finish.id} delay={i * 0.08}>
              {finish.id === "mariaLuisa" ? (
                <MatColorPicker palette={prints.matPalette} label={prints.matPaletteLabel} hint={prints.matPaletteHint}>
                  {finishCard(finish, tones[i]!)}
                </MatColorPicker>
              ) : (
                finishCard(finish, tones[i]!)
              )}
            </Reveal>
          ))}
        </Box>

        {/* Sizes drawn to scale (3:2) */}
        <Stack direction="row" spacing={{ xs: 1.5, sm: 3, md: 5 }} sx={{ mt: { xs: 8, md: 10 }, alignItems: "flex-end", justifyContent: "center" }} aria-hidden>
          {prints.sizes.map((size, i) => (
            <Box key={size.cm} sx={{ width: `${(size.longEdge / maxEdge) * 26}%`, minWidth: 64 }}>
              <LandingPhoto spec={{ ...prints.image, tone: tones[i]!, alt: "" }} sizes="(min-width: 900px) 260px, 26vw" compact rounded={false} />
              <Typography sx={{ mt: 1.5, textAlign: "center", fontSize: { xs: "0.75rem", sm: "0.8125rem" }, fontWeight: 500 }}>
                {size.name}
              </Typography>
              <Typography sx={{ textAlign: "center", fontSize: { xs: "0.625rem", sm: "0.75rem" }, whiteSpace: "nowrap", color: "text.secondary" }}>
                {size.cm}
              </Typography>
            </Box>
          ))}
        </Stack>

        {/* Price table: sizes × finishes */}
        <Box sx={{ mt: { xs: 6, md: 8 }, border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "hidden", backgroundColor: "background.default" }}>
          <Box
            sx={{
              ...OVERLINE_SX,
              display: "grid",
              gridTemplateColumns: { xs: "1.2fr repeat(3, 1fr)", sm: "1.4fr repeat(3, 1fr)" },
              gap: 1,
              px: { xs: 1.5, sm: 3 },
              py: 2,
              borderBottom: "1px solid",
              borderColor: "divider",
              fontSize: { xs: "0.5625rem", sm: "0.6875rem" },
              letterSpacing: { xs: "0.08em", sm: "0.18em" },
            }}
          >
            <span>{prints.sizeColumn}</span>
            {prints.finishes.map((finish) => (
              <span key={finish.id} style={{ textAlign: "right" }}>{finish.name}</span>
            ))}
          </Box>
          {prints.sizes.map((size, i) => (
            <Box
              key={size.cm}
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1.2fr repeat(3, 1fr)", sm: "1.4fr repeat(3, 1fr)" },
                gap: 1,
                alignItems: "baseline",
                px: { xs: 1.5, sm: 3 },
                py: { xs: 2, sm: 2.5 },
                borderTop: i === 0 ? "none" : "1px solid",
                borderColor: "divider",
              }}
            >
              <Box>
                <Typography sx={{ fontFamily: DISPLAY_FONT, fontSize: { xs: "1.0625rem", sm: "1.375rem" } }}>{size.name}</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
                  {size.cm}
                </Typography>
              </Box>
              {prints.finishes.map((finish) => (
                <Typography key={finish.id} sx={{ textAlign: "right", fontSize: { xs: "0.875rem", sm: "1.0625rem" } }}>
                  {size.prices[finish.id]}
                </Typography>
              ))}
            </Box>
          ))}
        </Box>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mt: 4, alignItems: { sm: "center" }, justifyContent: "space-between" }}>
          <Typography variant="caption" color="text.secondary">{prints.priceNote}</Typography>
          <Button
            component="a"
            href={whatsappLink(prints.ctaMessage)}
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            color="inherit"
            sx={{ ...PILL_BUTTON_SX, borderColor: "divider", alignSelf: { xs: "flex-start", sm: "auto" } }}
          >
            {prints.cta}
          </Button>
        </Stack>
      </Container>
    </Box>
  );
}

// -------------------------------------------------------------------- about

export function AboutSection({ c }: SectionProps) {
  return (
    <Box component="section" id="nosotros" aria-label={c.sectionLabels.about} sx={{ py: SECTION_PY, borderTop: "1px solid", borderBottom: "1px solid", borderColor: "divider", scrollMarginTop: 72 }}>
      <Container maxWidth="lg">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1.1fr" }, gap: { xs: 6, md: 10 }, alignItems: "start" }}>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: { xs: 1.5, sm: 2 } }}>
            {c.about.people.map((person, i) => (
              <Reveal key={person.name} delay={i * 0.1} sx={{ mt: i === 1 ? { xs: 4, md: 8 } : 0 }}>
                <LandingPhoto spec={person.image} sizes="(min-width: 900px) 240px, 45vw" />
                <Typography sx={{ mt: 1.5, fontWeight: 500 }}>{person.name}</Typography>
                <Typography variant="caption" color="text.secondary">{person.role}</Typography>
              </Reveal>
            ))}
          </Box>

          <Reveal delay={0.1}>
            <SectionHeading overline={c.about.overline} title={c.about.title} />
            {c.about.paragraphs.map((p) => (
              <Typography key={p} sx={{ mt: 2.5, color: "text.secondary", lineHeight: 1.7, fontSize: { md: "1.0625rem" } }}>
                {p}
              </Typography>
            ))}
          </Reveal>
        </Box>
      </Container>
    </Box>
  );
}

// ---------------------------------------------------------------------- faq

export function FaqSection({ c }: SectionProps) {
  return (
    <Box component="section" id="faq" aria-label={c.sectionLabels.faq} sx={{ py: SECTION_PY, scrollMarginTop: 72 }}>
      <Container maxWidth="md">
        <Reveal>
          <SectionHeading overline={c.faq.overline} title={c.faq.title} align="center" />
        </Reveal>
        <Box sx={{ mt: { xs: 5, md: 7 } }}>
          {c.faq.items.map((item) => (
            <Accordion
              key={item.q}
              disableGutters
              elevation={0}
              square
              sx={{
                backgroundColor: "transparent",
                border: "none",
                borderTop: "1px solid",
                borderColor: "divider",
                "&:last-of-type": { borderBottom: "1px solid", borderColor: "divider" },
                "&::before": { display: "none" },
              }}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: 0, py: 1 }}>
                <Typography component="h3" sx={{ fontWeight: 500, fontSize: { xs: "1rem", sm: "1.0625rem" } }}>
                  {item.q}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 0, pt: 0, pb: 3 }}>
                <Typography sx={{ color: "text.secondary", lineHeight: 1.7 }}>{item.a}</Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      </Container>
    </Box>
  );
}

// ------------------------------------------------------------------ contact

export function ContactSection({ c }: SectionProps) {
  return (
    <Box component="section" id="contacto" aria-label={c.sectionLabels.contact} sx={{ pb: { xs: 4, md: 6 } }}>
      <Container maxWidth="lg">
        <Reveal
          sx={{
            px: { xs: 3, sm: 6, md: 10 },
            py: { xs: 7, md: 10 },
            borderRadius: 3,
            textAlign: "center",
            background: "linear-gradient(150deg, #EFE8DE 0%, #E4DDD2 50%, #D9D1C4 100%)",
            "--contact-accent": "#6B5E4F",
            "--contact-muted": "#5A4E40",
            ".dark &": {
              background: "linear-gradient(150deg, #24201B 0%, #1E1B17 50%, #191714 100%)",
              border: "1px solid",
              borderColor: "divider",
              "--contact-accent": "#B5A893",
              "--contact-muted": "#CFC4B4",
            },
          }}
        >
          <Typography component="span" sx={{ ...OVERLINE_SX, color: "var(--contact-accent)" }}>
            {c.hero.headline} {c.hero.headlineAccent} · {c.region}
          </Typography>
          <Typography component="h2" sx={{ mt: 2, fontFamily: DISPLAY_FONT, fontWeight: 400, fontSize: { xs: "2.25rem", sm: "3rem", md: "3.5rem" }, lineHeight: 1.05, letterSpacing: "-0.02em" }}>
            <Typewriter text={c.contact.title} speed={45} keepCaret />
          </Typography>
          <Typography sx={{ mt: 2, mx: "auto", maxWidth: 520, color: "var(--contact-muted)", lineHeight: 1.65 }}>
            {c.contact.text}
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 4.5, justifyContent: "center" }}>
            <Button component="a" href={c.quoteLink} target="_blank" rel="noopener noreferrer" variant="contained" size="large" startIcon={<WhatsAppIcon />} sx={PILL_BUTTON_SX}>
              {STUDIO_SOCIAL_LINKS.whatsappDisplay}
            </Button>
            <Button
              component="a"
              href={STUDIO_SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              variant="outlined"
              color="inherit"
              size="large"
              startIcon={<InstagramIcon />}
              sx={{ ...PILL_BUTTON_SX, borderColor: "divider" }}
            >
              Instagram
            </Button>
          </Stack>
        </Reveal>
      </Container>
    </Box>
  );
}
