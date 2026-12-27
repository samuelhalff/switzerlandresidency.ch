import type { CSSProperties } from "react";
import { imageFor, images, type ImageName } from "@/lib/images";
import type { Locale } from "@/lib/i18n";

type Props = {
  name: ImageName;
  className?: string;
  /** CSS object-position, e.g. "center 30%". */
  position?: string;
  /** Above-the-fold images: eager-load with a high fetch priority instead of lazy. */
  priority?: boolean;
  /** Mobile rendered width, used by the static responsive sources. */
  mobileSizes?: string;
  /** Rendered width from 768px up, for images that declare a `size`. */
  sizes?: string;
} & ({ decorative: true; locale?: Locale } | { decorative?: false; locale: Locale });

/**
 * Photo slot rendered as a real <img> filling its box (object-fit: cover) over a warm gradient:
 * if the file in public/images/ is missing, the gradient shows through and nothing breaks.
 */
export default function ImageSlot(props: Props) {
  const { name, className = "", position, priority, mobileSizes = "100vw", sizes = "100vw" } = props;
  const { src } = images[name];
  const size = "size" in images[name] ? (images[name] as { size: [number, number] }).size : undefined;
  const basename = src.replace(/^\/images\//, "").replace(/\.webp$/, "");
  const widths = name === "hero" ? [320, 640, 900, 1200] : [320, 640, 900];
  const mobileSrcSet = widths.map((width) => `/images/responsive/${basename}-${width}.webp ${width}w`).join(", ");
  const phoneSrcSet = [320, 640].map((width) => `/images/responsive/${basename}-${width}.webp ${width}w`).join(", ");
  const fullSrcSet = size
    ? [
        ...[640, 1024, 1600].map((width) => `/images/responsive/${basename}-${width}.webp ${width}w`),
        ...(size[0] > 1600 ? [`${src} ${size[0]}w`] : []),
      ].join(", ")
    : undefined;
  const style = (position ? { "--img-pos": position } : undefined) as CSSProperties | undefined;
  const img = (alt: string) => (
    <picture>
      {name !== "hero" ? <source media="(max-width: 480px)" type="image/webp" srcSet={phoneSrcSet} sizes={mobileSizes} /> : null}
      <source media="(max-width: 767px)" type="image/webp" srcSet={mobileSrcSet} sizes={mobileSizes} />
      <img src={src} srcSet={fullSrcSet} sizes={size ? sizes : undefined} width={size?.[0]} height={size?.[1]} alt={alt} decoding="async" loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} />
    </picture>
  );
  if (props.decorative || !props.locale) {
    return (
      <div className={`img-slot ${className}`} style={style} aria-hidden="true">
        {img("")}
      </div>
    );
  }
  return (
    <div className={`img-slot ${className}`} style={style}>
      {img(imageFor(name, props.locale).alt)}
    </div>
  );
}
