import { notFound } from "next/navigation";
import { ShopHeader } from "@/components/ui/shop-header";
import { ProductPage } from "@/components/ui/product-page";
import {
  SELLABLE_FLAVOURS, SELLABLE_SIZES, flavourSlug, listPriceCents, shopUrl, sizeParam, urlSlug,
} from "@/lib/catalog";
import { money } from "@/lib/cart";

/** One static page per flavour — 15 of them, built at export time. */
export function generateStaticParams() {
  return SELLABLE_FLAVOURS.map((f) => ({ slug: urlSlug(f.name) }));
}

const bySlug = (slug: string) =>
  SELLABLE_FLAVOURS.find((f) => urlSlug(f.name) === slug) ?? null;

export async function generateMetadata({ params }: PageProps<"/cakes/[slug]">) {
  const { slug } = await params;
  const f = bySlug(slug);
  if (!f) return {};
  return {
    title: `${f.name} Cake Sydney, 100% Eggless | Num Nums Bakery`,
    description: describe(f.name),
    alternates: { canonical: shopUrl(`/cakes/${slug}`) },
    robots: { index: true, follow: true },
  };
}

const priceCents = (code: string, name: string) => {
  const cents = listPriceCents(code, name);
  if (cents == null) throw new Error(`no list price for ${name}, ${code}`);
  return cents;
};

const FEWEST = SELLABLE_SIZES[0].serves?.split("–")[0];
const MOST = SELLABLE_SIZES[SELLABLE_SIZES.length - 1].serves?.split("–")[1];

/** Catalogue facts only: the blurbs in flavour-copy.ts still await review. */
const describe = (name: string) =>
  `Eggless ${name} cake from ${money(priceCents(SELLABLE_SIZES[0].code, name))}, ` +
  `in ${SELLABLE_SIZES.length} sizes serving ${FEWEST} to ${MOST}. ` +
  "Order online with 2 days' notice and pick up in Harris Park or Riverstone.";

/**
 * Google's shape for one cake sold in several sizes: a ProductGroup whose
 * variants each have a price and a link that opens with that size chosen. Its
 * docs rule out AggregateOffer for sizes. No rating: the Google rating is a shop's, not
 * a cake's. No delivery details, because we do not deliver.
 */
function jsonLd(name: string, slug: string) {
  const url = shopUrl(`/cakes/${slug}`);
  const image = shopUrl(`/cakes/${flavourSlug(name)}.webp`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProductGroup",
        "@id": `${url}#product`,
        name: `${name} eggless cake`,
        description: describe(name),
        url,
        image,
        brand: { "@type": "Brand", name: "Num Nums Bakery" },
        productGroupID: slug,
        variesBy: ["https://schema.org/size"],
        hasVariant: SELLABLE_SIZES.map((s) => ({
          "@type": "Product",
          sku: `${slug}-${sizeParam(s.code)}`,
          name: `${name} eggless cake, ${s.code}`,
          description: `${s.code} eggless ${name} cake, serves ${s.serves}.`,
          image,
          size: s.code,
          offers: {
            "@type": "Offer",
            url: `${url}?size=${sizeParam(s.code)}`,
            price: (priceCents(s.code, name) / 100).toFixed(2),
            priceCurrency: "AUD",
            availability: "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://numnumsbakery.com.au/" },
          { "@type": "ListItem", position: 2, name: "Shop Cakes", item: shopUrl() },
          { "@type": "ListItem", position: 3, name, item: url },
        ],
      },
    ],
  };
}

export default async function CakePage({ params }: PageProps<"/cakes/[slug]">) {
  const { slug } = await params;
  const f = bySlug(slug);
  if (!f) notFound();

  // Four others to move to, so "not this one" stays inside the shop.
  const related = SELLABLE_FLAVOURS
    .filter((o) => o.name !== f.name)
    .sort((a, b) => POPULAR.indexOf(a.name) - POPULAR.indexOf(b.name))
    .slice(0, 4)
    .map((o) => o.name);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(f.name, slug)).replace(/</g, "\\u003c") }}
      />
      <ShopHeader />
      <ProductPage flavour={f.name} premium={Boolean(f.premium)} related={related} />
    </>
  );
}

/** Same order the catalogue uses — the order book on 2026-09-13. */
const POPULAR = [
  "Chocolate", "Butterscotch", "Pineapple", "Vanilla", "Rasmalai", "Black Forest",
  "Cookies & Cream", "White Forest", "Mango", "Strawberry",
  "Red Velvet", "Lychee", "Tiramisu", "Blueberry", "Ferrero Rocher",
];
