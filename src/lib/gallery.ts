import type { GalleryItem } from "@/components/ui/ProductGallery";
import { getSite, localize, productImageUrl, type ResolvedProduct } from "./content";
import { fill, type Locale } from "./i18n";
import type { Messages } from "./messages";
import type { Category } from "./schema";
import { whatsappUrl } from "./whatsapp";

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

/**
 * Turns content products into what the (client-side) gallery needs: localised text,
 * image URLs with sizes, price lines, and a ready-made WhatsApp enquiry link per product.
 */
export function toGalleryItems(
  entries: { category: Category; product: ResolvedProduct }[],
  locale: Locale,
  messages: Messages,
  options: { showCategory?: boolean } = {},
): GalleryItem[] {
  const site = getSite();
  return entries.map(({ category, product }) => {
    const categoryName = localize(category.name, locale);
    const name = localize(product.name, locale);
    return {
      id: `${category.slug}/${product.slug}`,
      name,
      description: product.description ? localize(product.description, locale) : undefined,
      category: options.showCategory ? categoryName : undefined,
      images: product.images.map((image) => ({
        src: productImageUrl(category.slug, image.src),
        alt: localize(image.alt, locale),
        width: image.width,
        height: image.height,
      })),
      priceLines: site.showPrices
        ? product.prices.map((p) =>
            p.note ? `${rupees(p.amount)} · ${localize(p.note, locale)}` : rupees(p.amount),
          )
        : [],
      enquireUrl: whatsappUrl(
        site.phone.whatsapp,
        fill(messages.whatsapp.product, { name, category: categoryName }),
      ),
    };
  });
}
