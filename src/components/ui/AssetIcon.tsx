type AssetIconProps = {
  src: string;
  alt?: string;
  className?: string;
};

/** Keeps downloaded Figma SVGs at their authored intrinsic dimensions. */
export function AssetIcon({ src, alt = "", className }: AssetIconProps) {
  // eslint-disable-next-line @next/next/no-img-element -- Next Image width/height props distort these authored SVG dimensions.
  return <img src={src} alt={alt} aria-hidden={alt ? undefined : true} className={className} />;
}
