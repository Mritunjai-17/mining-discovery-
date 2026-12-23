import Link from "next/link";
import Image from "next/image";
import logo from "@/public/logo-md.png";

interface BrandLogoProps {
  alt?: string;
  className?: string;
  imageClassName?: string;
  preload?: boolean;
}

export default function BrandLogo({
  alt = "Mining Discovery logo",
  className = "",
  imageClassName = "",
  preload = false,
}: BrandLogoProps) {
  return (
    <Link href="/" className={`block ${className}`.trim()}>
      <Image
        src={logo}
        alt={alt}
        preload={preload}
        sizes="(max-width: 640px) 160px, (max-width: 1024px) 200px, 240px"
        className={`h-auto w-full object-contain object-left ${imageClassName}`.trim()}
      />
    </Link>
  );
}
