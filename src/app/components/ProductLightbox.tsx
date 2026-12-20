"use client";

import Lightbox from "yet-another-react-lightbox";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/counter.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import type { ProductImage } from "../../data/products";

/* ── Full-screen product gallery ───────────────────────────────
   yet-another-react-lightbox: keyboard, swipe, pinch / wheel zoom and
   thumbnails. Loaded on demand by the product page gallery. */

const widths = [320, 640, 1200];

/* Product photos are 4:5; srcSet lets the browser pick the right size */
const toSlide = (img: ProductImage) => ({
  src: `${img.base}-1200.webp`,
  alt: img.alt,
  width: 1200,
  height: 1500,
  srcSet: widths.map((w) => ({ src: `${img.base}-${w}.webp`, width: w, height: (w * 5) / 4 })),
});

const backdrop = "rgba(8, 20, 44, 0.96)";

export default function ProductLightbox({
  images, index, open, onClose, onView, onExited,
}: {
  images: ProductImage[];
  index: number;
  open: boolean;
  onClose: () => void;
  /* Keeps the page gallery on the photo last viewed */
  onView: (index: number) => void;
  onExited: () => void;
}) {
  return (
    <Lightbox
      open={open}
      close={onClose}
      index={index}
      slides={images.map(toSlide)}
      plugins={[Zoom, Thumbnails, Counter]}
      on={{ view: ({ index: i }) => onView(i), exited: onExited }}
      zoom={{ scrollToZoom: true, maxZoomPixelRatio: 1.5 }}
      thumbnails={{
        width: 64,
        height: 80,
        border: 2,
        borderColor: "rgba(255, 255, 255, 0.12)",
        borderRadius: 10,
        padding: 0,
        gap: 12,
        imageFit: "cover",
        vignette: false,
      }}
      controller={{ closeOnBackdropClick: true }}
      styles={{
        container: { backgroundColor: backdrop },
        thumbnailsContainer: { backgroundColor: backdrop },
        thumbnail: { backgroundColor: "#21385a" },
      }}
    />
  );
}
