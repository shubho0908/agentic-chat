import { ogAlt, ogSize, renderOgImage } from "@/components/og/ogImage";

export const alt = ogAlt;
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderOgImage();
}
