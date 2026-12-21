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
import type { ReactNode } from "react";
import {
  ABOUT,
  DELIVERY,
  FAQ,
  HERO,
  type FinishId,
  PHOTOBOOK,
  PORTFOLIO,
  PRINTS,
  QUOTE_LINK,
  SERVICES,
  STUDIO,
  whatsappLink,
} from "@/content/landing";
import { STUDIO_SOCIAL_LINKS } from "@/lib/studio";
import { PhotoPlaceholder } from "./PhotoPlaceholder";
import { DISPLAY_FONT, OVERLINE_SX, SectionHeading } from "./SectionHeading";

const SECTION_PY = { xs: 9, md: 14 };

const PILL_BUTTON_SX = { borderRadius: 999, px: 3, py: 1.25 } as const;

// --------------------------------------------------------------------- hero

export function HeroSection() {
  const [main, second, third] = HERO.images;
  return (
    <Box component="section" aria-labelledby="hero-title" sx={{ pt: { xs: 4, md: 8 }, pb: SECTION_PY }}>
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1.05fr 1fr" },
            gap: { xs: 6, md: 8 },
            alignItems: "center",
          }}
        >
          <Box>
            {/* The keyword-rich kicker is the page's single <h1> (SEO); the big
                headline below is presentational. */}
            <Typography id="hero-title" component="h1" sx={{ ...OVERLINE_SX, fontWeight: 400, lineHeight: 1.6 }}>
              {HERO.overline}
            </Typography>
            <Typography
              component="p"
              sx={{
                mt: 2.5,
                fontFamily: DISPLAY_FONT,
                fontWeight: 400,
                fontSize: { xs: "2.75rem", sm: "3.75rem", md: "4.5rem" },
                lineHeight: 1.02,
                letterSpacing: "-0.025em",
              }}
            >
              Momentos reales,{" "}
              <Box component="em" sx={{ fontStyle: "italic", color: "text.secondary" }}>
                contados con calma.
              </Box>
            </Typography>
            <Typography sx={{ mt: 3, maxWidth: 520, fontSize: { xs: "1.0625rem", md: "1.125rem" }, lineHeight: 1.65, color: "text.secondary" }}>
              {HERO.subtitle}
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 4.5 }}>
              <Button
                component="a"
                href={QUOTE_LINK}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                size="large"
                startIcon={<WhatsAppIcon />}
                sx={PILL_BUTTON_SX}
              >
                Cotizar por WhatsApp
              </Button>
              <Button component="a" href="#servicios" variant="outlined" color="inherit" size="large" sx={{ ...PILL_BUTTON_SX, borderColor: "divider" }}>
                Ver servicios
              </Button>
            </Stack>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: "1.25fr 1fr", gap: { xs: 1.5, sm: 2 }, alignItems: "end" }}>
            <PhotoPlaceholder {...main!} />
            <Stack spacing={{ xs: 1.5, sm: 2 }}>
              <PhotoPlaceholder {...second!} />
              <PhotoPlaceholder {...third!} />
              <Typography variant="caption" color="text.secondary" sx={{ letterSpacing: "0.08em" }}>
                {STUDIO.region}
              </Typography>
            </Stack>
          </Box>
        </Box>
      </Container>
    </Box>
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

export function ServicesSection() {
  const [event, ...others] = SERVICES;
  return (
    <Box component="section" id="servicios" aria-label="Servicios" sx={{ py: SECTION_PY, scrollMarginTop: 72 }}>
      <Container maxWidth="lg">
        <SectionHeading
          overline="Servicios"
          title="Lo que hacemos"
          intro="Fotografía y video para bodas, XV años, eventos sociales, retratos y familias."
        />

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
            <PhotoPlaceholder {...event.image} />
            <Box>
              <Typography sx={{ ...OVERLINE_SX, letterSpacing: "0.12em" }}>{event.number} · Paquete principal</Typography>
              <Typography component="h3" sx={{ mt: 1, fontFamily: DISPLAY_FONT, fontSize: { xs: "1.875rem", md: "2.25rem" }, lineHeight: 1.1 }}>
                {event.title}
              </Typography>
              <Typography sx={{ mt: 1.5, color: "text.secondary", lineHeight: 1.65 }}>{event.description}</Typography>
              {event.includes && <IncludesList items={event.includes} />}
              <Stack direction="row" sx={{ mt: 1, alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
                <PriceTag price={event.price} note={event.priceNote} />
                <Button
                  component="a"
                  href={whatsappLink("Hola, me interesa la cobertura completa de evento (foto y video). ¿Tienen disponible mi fecha?")}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  startIcon={<WhatsAppIcon />}
                  sx={PILL_BUTTON_SX}
                >
                  Apartar fecha
                </Button>
              </Stack>
            </Box>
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
            <Box sx={{ order: { xs: 2, md: 1 } }}>
              <Typography sx={{ ...OVERLINE_SX, letterSpacing: "0.12em" }}>{service.number}</Typography>
              <Typography component="h3" sx={{ mt: 1, fontFamily: DISPLAY_FONT, fontSize: { xs: "1.875rem", md: "2.25rem" }, lineHeight: 1.1 }}>
                {service.title}
              </Typography>
              <Typography sx={{ mt: 1.5, color: "text.secondary", lineHeight: 1.65 }}>{service.description}</Typography>
              <Tags tags={service.tags} />
              {service.includes && <IncludesList items={service.includes} />}
              <PriceTag price={service.price} note={service.priceNote} />
            </Box>
            <Box sx={{ order: { xs: 1, md: 2 }, maxWidth: { md: 440 }, justifySelf: { md: "end" }, width: "100%" }}>
              <PhotoPlaceholder {...service.image} />
            </Box>
          </Box>
        ))}
      </Container>
    </Box>
  );
}

// ---------------------------------------------------------------- portfolio

export function PortfolioSection() {
  return (
    <Box component="section" aria-label="Portafolio" sx={{ pb: SECTION_PY }}>
      <Container maxWidth="lg">
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { sm: "flex-end" } }}>
          <SectionHeading overline="Portafolio" title="Una mirada a nuestro trabajo" />
          <Button
            component="a"
            href={STUDIO_SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            color="inherit"
            endIcon={<ArrowOutwardIcon fontSize="small" />}
            sx={{ alignSelf: { xs: "flex-start", sm: "auto" }, color: "text.secondary" }}
          >
            Ver más en Instagram
          </Button>
        </Stack>
        <Box
          sx={{
            mt: { xs: 5, md: 7 },
            columnCount: { xs: 2, md: 3 },
            columnGap: { xs: "12px", md: "20px" },
            "& > *": { breakInside: "avoid", mb: { xs: "12px", md: "20px" } },
          }}
        >
          {PORTFOLIO.map((item) => (
            <PhotoPlaceholder key={item.label} {...item} />
          ))}
        </Box>
      </Container>
    </Box>
  );
}

// ----------------------------------------------------------------- delivery

export function DeliverySection() {
  return (
    <Box component="section" aria-label="Entrega" sx={{ py: SECTION_PY, backgroundColor: "#121212", color: "#F5F5F5", ".dark &": { backgroundColor: "#161616", borderTop: "1px solid", borderBottom: "1px solid", borderColor: "divider" } }}>
      <Container maxWidth="lg">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: { xs: 6, md: 10 }, alignItems: "center" }}>
          <Box>
            <SectionHeading overline="Experiencia de entrega" title={DELIVERY.title} intro={DELIVERY.intro} invert />
            <Stack spacing={3} sx={{ mt: 5 }}>
              {DELIVERY.features.map((feature, index) => (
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
          </Box>

          <Box>
            {/* Mock of the private gallery (decorative) */}
            <Box aria-hidden sx={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: 2, overflow: "hidden", backgroundColor: "#1A1A1A" }}>
              <Stack direction="row" spacing={1} sx={{ px: 2, py: 1.5, borderBottom: "1px solid rgba(255,255,255,0.08)", alignItems: "center" }}>
                {[0, 1, 2].map((dot) => (
                  <Box key={dot} sx={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.18)" }} />
                ))}
                <Box sx={{ ml: 1.5, px: 1.5, py: 0.5, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.06)", fontSize: "0.75rem", color: "rgba(245,245,245,0.7)" }}>
                  /gallery/tu-evento
                </Box>
              </Stack>
              <Box sx={{ p: { xs: 1.5, sm: 2 }, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: { xs: 1, sm: 1.5 } }}>
                {(["sand", "stone", "sage", "dusk", "stone", "sand"] as const).map((tone, i) => (
                  <PhotoPlaceholder key={i} label={i === 0 ? "Preview 3:2" : ""} ratio="3:2" tone={tone} compact />
                ))}
              </Box>
            </Box>

            <Box sx={{ mt: 3, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 2 }}>
              {DELIVERY.extensions.map((ext, i) => (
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
              Almacenamiento incluido de hasta 20–25 GB por evento.
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

// ---------------------------------------------------------------- photobook

export function PhotobookSection() {
  return (
    <Box component="section" id="fotolibro" aria-label="Fotolibro" sx={{ py: SECTION_PY, scrollMarginTop: 72 }}>
      <Container maxWidth="lg">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.2fr 1fr" }, gap: { xs: 5, md: 8 }, alignItems: "center" }}>
          <Box>
            <Box sx={{ p: { xs: 1, sm: 1.5 }, backgroundColor: "background.paper", border: "1px solid", borderColor: "divider", boxShadow: "0 24px 50px -30px rgba(18,18,18,0.4)", position: "relative" }}>
              <PhotoPlaceholder {...PHOTOBOOK.image} />
              {/* book spine */}
              <Box aria-hidden sx={{ position: "absolute", top: { xs: 8, sm: 12 }, bottom: { xs: 8, sm: 12 }, left: "50%", width: "1px", backgroundColor: "rgba(18,18,18,0.18)" }} />
            </Box>
          </Box>

          <Box>
            <SectionHeading overline="Fotolibro" title={PHOTOBOOK.title} intro={PHOTOBOOK.intro} />
            <Typography sx={{ mt: 3, fontFamily: DISPLAY_FONT, fontSize: { xs: "2rem", md: "2.5rem" }, lineHeight: 1 }}>
              {PHOTOBOOK.price}
            </Typography>
            <Box component="dl" sx={{ m: 0, mt: 3 }}>
              {PHOTOBOOK.specs.map((spec) => (
                <Box key={spec.label} sx={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: 2, py: 1.25, borderTop: "1px solid", borderColor: "divider" }}>
                  <Box component="dt" sx={{ fontSize: "0.875rem", fontWeight: 500 }}>{spec.label}</Box>
                  <Box component="dd" sx={{ m: 0, fontSize: "0.875rem", color: "text.secondary" }}>{spec.value}</Box>
                </Box>
              ))}
            </Box>
            <Typography component="h3" sx={{ ...OVERLINE_SX, mt: 4 }}>
              Cómo se entrega
            </Typography>
            <Box component="ol" sx={{ m: 0, mt: 1.5, pl: 2.5, color: "text.secondary", "& li": { py: 0.5, lineHeight: 1.55 } }}>
              {PHOTOBOOK.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </Box>
            <Button
              component="a"
              href={whatsappLink("Hola, me interesa el fotolibro de 25 × 51 cm. ¿Me dan informes?")}
              target="_blank"
              rel="noopener noreferrer"
              variant="outlined"
              color="inherit"
              sx={{ ...PILL_BUTTON_SX, mt: 4, borderColor: "divider" }}
            >
              Pedir mi fotolibro
            </Button>
          </Box>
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
  mariaLuisa: (content) => (
    <Box sx={{ p: { xs: "4px", sm: "6px" }, backgroundColor: "#2B2A28", boxShadow: "0 18px 40px -24px rgba(18,18,18,0.45)" }}>
      <Box sx={{ p: { xs: "8px", sm: "14px" }, backgroundColor: "#F4F1EA" }}>{content}</Box>
    </Box>
  ),
};

export function PrintsSection() {
  const maxEdge = Math.max(...PRINTS.sizes.map((s) => s.longEdge));
  const tones = ["sage", "sand", "stone"] as const;
  return (
    <Box component="section" id="impresos" aria-label="Cuadros impresos" sx={{ py: SECTION_PY, backgroundColor: "background.paper", borderTop: "1px solid", borderColor: "divider", scrollMarginTop: 72 }}>
      <Container maxWidth="lg">
        <SectionHeading overline="Impresos" title={PRINTS.title} intro={PRINTS.intro} />

        {/* The three finishes, side by side */}
        <Box sx={{ mt: { xs: 6, md: 8 }, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: { xs: 5, sm: 3, md: 5 } }}>
          {PRINTS.finishes.map((finish, i) => (
            <Box key={finish.id}>
              <Box sx={{ px: { xs: 4, sm: 1, md: 3 } }} aria-hidden>
                {FRAME_STYLES[finish.id](<PhotoPlaceholder label="Preview 3:2" ratio="3:2" tone={tones[i]!} compact />)}
              </Box>
              <Typography component="h3" sx={{ mt: 3, fontFamily: DISPLAY_FONT, fontSize: "1.5rem" }}>{finish.name}</Typography>
              <Typography sx={{ ...OVERLINE_SX, mt: 0.5 }}>{finish.detail}</Typography>
              <Typography sx={{ mt: 1, color: "text.secondary", fontSize: "0.9375rem", lineHeight: 1.6 }}>{finish.text}</Typography>
              {finish.id === "mariaLuisa" && (
                <Box sx={{ mt: 2 }}>
                  <Stack direction="row" spacing={1} aria-label="Paleta de colores para la María Luisa (por definir)">
                    {PRINTS.matPalette.map((swatch) => (
                      <Box
                        key={swatch.name}
                        title={swatch.name}
                        sx={{ width: 24, height: 24, borderRadius: "50%", backgroundColor: swatch.hex, border: "1px solid", borderColor: "divider" }}
                      />
                    ))}
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                    Paleta de colores disponible próximamente.
                  </Typography>
                </Box>
              )}
            </Box>
          ))}
        </Box>

        {/* Sizes drawn to scale (3:2) */}
        <Stack direction="row" spacing={{ xs: 1.5, sm: 3, md: 5 }} sx={{ mt: { xs: 8, md: 10 }, alignItems: "flex-end", justifyContent: "center" }} aria-hidden>
          {PRINTS.sizes.map((size, i) => (
            <Box key={size.cm} sx={{ width: `${(size.longEdge / maxEdge) * 26}%`, minWidth: 64 }}>
              <PhotoPlaceholder label="Preview 3:2" ratio="3:2" tone={tones[i]!} compact />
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
            <span>Medida</span>
            {PRINTS.finishes.map((finish) => (
              <span key={finish.id} style={{ textAlign: "right" }}>{finish.name}</span>
            ))}
          </Box>
          {PRINTS.sizes.map((size, i) => (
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
              {PRINTS.finishes.map((finish) => (
                <Typography key={finish.id} sx={{ textAlign: "right", fontSize: { xs: "0.875rem", sm: "1.0625rem" } }}>
                  {size.prices[finish.id]}
                </Typography>
              ))}
            </Box>
          ))}
        </Box>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mt: 4, alignItems: { sm: "center" }, justifyContent: "space-between" }}>
          <Typography variant="caption" color="text.secondary">Precios en pesos mexicanos (MXN), proporción 3:2.</Typography>
          <Button
            component="a"
            href={whatsappLink("Hola, me interesa un cuadro impreso. ¿Me pueden dar informes?")}
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            color="inherit"
            sx={{ ...PILL_BUTTON_SX, borderColor: "divider", alignSelf: { xs: "flex-start", sm: "auto" } }}
          >
            Pedir un cuadro
          </Button>
        </Stack>
      </Container>
    </Box>
  );
}

// -------------------------------------------------------------------- about

export function AboutSection() {
  return (
    <Box component="section" id="nosotros" aria-label="Nosotros" sx={{ py: SECTION_PY, borderTop: "1px solid", borderBottom: "1px solid", borderColor: "divider", scrollMarginTop: 72 }}>
      <Container maxWidth="lg">
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1.1fr" }, gap: { xs: 6, md: 10 }, alignItems: "start" }}>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: { xs: 1.5, sm: 2 } }}>
            {ABOUT.people.map((person, i) => (
              <Box key={person.name} sx={{ mt: i === 1 ? { xs: 4, md: 8 } : 0 }}>
                <PhotoPlaceholder {...person.image} />
                <Typography sx={{ mt: 1.5, fontWeight: 500 }}>{person.name}</Typography>
                <Typography variant="caption" color="text.secondary">{person.role}</Typography>
              </Box>
            ))}
          </Box>

          <Box>
            <SectionHeading overline="Nosotros" title={ABOUT.title} />
            {ABOUT.paragraphs.map((p) => (
              <Typography key={p} sx={{ mt: 2.5, color: "text.secondary", lineHeight: 1.7, fontSize: { md: "1.0625rem" } }}>
                {p}
              </Typography>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

// ---------------------------------------------------------------------- faq

export function FaqSection() {
  return (
    <Box component="section" id="faq" aria-label="Preguntas frecuentes" sx={{ py: SECTION_PY, scrollMarginTop: 72 }}>
      <Container maxWidth="md">
        <SectionHeading overline="FAQ" title="Preguntas frecuentes" align="center" />
        <Box sx={{ mt: { xs: 5, md: 7 } }}>
          {FAQ.map((item) => (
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

export function ContactSection() {
  return (
    <Box component="section" id="contacto" aria-label="Contacto" sx={{ pb: { xs: 4, md: 6 } }}>
      <Container maxWidth="lg">
        <Box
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
            {STUDIO.region}
          </Typography>
          <Typography component="h2" sx={{ mt: 2, fontFamily: DISPLAY_FONT, fontWeight: 400, fontSize: { xs: "2.25rem", sm: "3rem", md: "3.5rem" }, lineHeight: 1.05, letterSpacing: "-0.02em" }}>
            Cuéntanos de tu evento.
          </Typography>
          <Typography sx={{ mt: 2, mx: "auto", maxWidth: 520, color: "var(--contact-muted)", lineHeight: 1.65 }}>
            Escríbenos con la fecha, el lugar y el tipo de sesión. Te respondemos con disponibilidad y una cotización.
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 4.5, justifyContent: "center" }}>
            <Button component="a" href={QUOTE_LINK} target="_blank" rel="noopener noreferrer" variant="contained" size="large" startIcon={<WhatsAppIcon />} sx={PILL_BUTTON_SX}>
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
        </Box>
      </Container>
    </Box>
  );
}
