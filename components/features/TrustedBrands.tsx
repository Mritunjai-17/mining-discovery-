import Image from "next/image";
import { Marquee } from "@/components/ui/Marquee";
import Container from "@/components/ui/Container";
import SectionTitle from "@/components/ui/SectionTitle";
import { cn } from "@/lib/utils";

const brands = [
  { name: "Arras Minerals", src: "/trustedbrands/ARRAS Minerals LOGO.png" },
  { name: "Afrikor", src: "/trustedbrands/Afrikor LOGO.png" },
  { name: "Arizona Gold & Silver", src: "/trustedbrands/Arizona Gold & Silver LOGO.png" },
  { name: "Astra Exploration", src: "/trustedbrands/Astra Exploration LOGO.png" },
  { name: "Aurion Resources", src: "/trustedbrands/Aurion Resources LOGO.png" },
  { name: "Bluenergies", src: "/trustedbrands/BBluenergies LOGO.png" },
  { name: "Bactech", src: "/trustedbrands/Bactech LOGO.png" },
  { name: "Digipower X", src: "/trustedbrands/DIGIPOWER X LOGO.png" },
  { name: "Gold Hunter Resources", src: "/trustedbrands/Gold Hunter Resources LOGO.png" },
  { name: "Golkor", src: "/trustedbrands/Golkor LOGO.png" },
  { name: "Guanajuato", src: "/trustedbrands/Guanajuato LOGO.png" },
  { name: "Harfang", src: "/trustedbrands/Harfang LOGO.png" },
  { name: "He Capital", src: "/trustedbrands/He Capital LOGO.png" },
  { name: "Kodiak Copper", src: "/trustedbrands/Kodiak Copper LOGO.png" },
  { name: "Leviathan", src: "/trustedbrands/Leviathan LOGO.png" },
  { name: "Loyalist", src: "/trustedbrands/Loyalist LOGO.png" },
  { name: "Mining Investment Event", src: "/trustedbrands/Mining Investment Event LOGO.png" },
  { name: "Noble Plains", src: "/trustedbrands/Noble Plains LOGO.png" },
  { name: "Pan Global", src: "/trustedbrands/Pan Global LOGO.png" },
  { name: "Power Metallic", src: "/trustedbrands/Power Metallic LOGO.png" },
  { name: "SilverWolf", src: "/trustedbrands/SilverWolf LOGO.png" },
  { name: "Spacekor", src: "/trustedbrands/Spacekor LOGO.png" },
  { name: "US Gold", src: "/trustedbrands/US GOLD LOGO.png" },
  { name: "USDC", src: "/trustedbrands/USDC LOGO.png" },
  { name: "Vivio Power", src: "/trustedbrands/Vivio Power LOGO.png" },
  { name: "West Red Lake", src: "/trustedbrands/West Red Lake LOGO.png" },
];

const firstRow = brands.slice(0, brands.length / 2);
const secondRow = brands.slice(brands.length / 2);

const BrandCard = ({
  name,
  src,
  className,
}: {
  name: string;
  src: string;
  className?: string;
}) => {
  return (
    <figure
      className={cn(
        "relative flex h-24 items-center justify-center overflow-hidden rounded-xl border p-4 transition-colors sm:h-28 lg:h-32",
        // light styles
        "border-gray-950/[.1] bg-gray-950/[.01] hover:bg-gray-950/[.05]",
        // dark styles
        "dark:border-gray-50/[.1] dark:bg-gray-50/[.10] dark:hover:bg-gray-50/[.15]",
        className
      )}
    >
      <Image
        src={src}
        alt={name}
        width={120}
        height={48}
        // width: "auto" lets the browser derive width from the CSS-set height so
        // the aspect ratio is preserved — without it Next warns that only one
        // dimension was modified. Heights are 30% larger than the base scale.
        className="h-[3.9rem] w-auto max-w-full object-contain sm:h-[4.55rem] md:mix-blend-multiply lg:h-[5.2rem]"
        style={{ width: "auto" }}
        unoptimized
        loading="lazy"
      />
    </figure>
  );
};

export default function TrustedBrands() {
  return (
    <section className="w-full border-t border-gray-200 bg-white py-10">
      <Container>
        <SectionTitle title="Our Trusted Brands" />
      </Container>

      {/* Mobile (<md): a SINGLE-line marquee. iOS Safari's WebContent process
          has a low per-tab memory ceiling, so we keep only one animating row
          here (the desktop layout below uses two). mix-blend is off below md and
          contain isolates the GPU layer to cap how much Safari has to composite. */}
      <div
        className="relative flex w-full flex-col overflow-hidden md:hidden"
        style={{ contain: "layout paint" }}
      >
        <Marquee repeat={2} pauseOnHover className="[--duration:40s] [--gap:1rem]">
          {brands.map((brand) => (
            <BrandCard key={brand.name} className="w-40" {...brand} />
          ))}
        </Marquee>
        {/* Fade to TRANSPARENT WHITE (#ffffff00) in sRGB — not `to-transparent`
            (transparent black) and not Tailwind's default `in oklab` interp,
            both of which fade white→grey at the midpoint and paint a dark line
            on iOS Safari. Explicit sRGB stops render cleanly on every engine. */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/6 bg-[linear-gradient(to_right,#ffffff,#ffffff00)]"></div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/6 bg-[linear-gradient(to_left,#ffffff,#ffffff00)]"></div>
      </div>

      {/* Desktop (md+): two-row animated marquee. Desktop Safari has a far higher
          memory ceiling, so the extra compositing here is safe.
          contain: "layout paint" isolates the marquee's GPU layers from the rest
          of the page. repeat={2} keeps the loop seamless while limiting how many
          heavy mix-blend/unoptimized image layers have to composite. */}
      <div
        className="relative hidden w-full flex-col items-center justify-center overflow-hidden md:flex"
        style={{ contain: "layout paint" }}
      >
        <Marquee repeat={2} pauseOnHover className="[--duration:40s] [--gap:1.5rem]">
          {firstRow.map((brand) => (
            <BrandCard key={brand.name} className="w-52 lg:w-60" {...brand} />
          ))}
        </Marquee>
        <Marquee reverse repeat={2} pauseOnHover className="[--duration:35s] [--gap:1.5rem]">
          {secondRow.map((brand) => (
            <BrandCard key={brand.name} className="w-52 lg:w-60" {...brand} />
          ))}
        </Marquee>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-[linear-gradient(to_right,#ffffff,#ffffff00)]"></div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/4 bg-[linear-gradient(to_left,#ffffff,#ffffff00)]"></div>
      </div>
    </section>
  );
}
