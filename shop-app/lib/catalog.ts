/**
 * The shop's view of the one price list.
 *
 * Imported from `ops/catalog.mjs` rather than copied — that file is gated by
 * both `verify-blog.mjs` and `ops/verify.mjs`, and a second copy here is how a
 * customer ends up charged a price the shop retired.
 *
 * Only the sizes that have a list price are sellable online: a Slice is sold
 * over the counter by the piece and a tiered cake is quoted per build, so both
 * return null and the checkout refuses them.
 */
import {
  SIZES, FLAVOURS, listPriceCents, flavourSlug,
  COLLECTION, collectionSlots, slotLabel, CLOSED_DATES, nextOpenDay,
} from "./catalog.generated.mjs";

export const SELLABLE_SIZES = SIZES.filter((s) => s.price != null);
export const SELLABLE_FLAVOURS = FLAVOURS;
export { listPriceCents, flavourSlug };
/** Per-store collection windows — the two shops keep different hours. */
export { COLLECTION, collectionSlots, slotLabel };
/** Days with no cake collections, and the step past them. */
export { CLOSED_DATES, nextOpenDay };

export const sizeLabel = (code: string) =>
  SIZES.find((s) => s.code === code)?.label ?? code;

export const sizeServes = (code: string) =>
  SIZES.find((s) => s.code === code)?.serves ?? null;

/**
 * The URL form of a flavour. Lowercased `flavourSlug` — kept separate because
 * `flavourSlug` names the image files and is gated by `ops/verify.mjs` against
 * the contents of `ops/cakes/`, so it cannot be changed to suit a URL.
 */
export const urlSlug = (name: string) => flavourSlug(name).toLowerCase();

/** The public address of a shop page, for canonicals and Product data. */
export const shopUrl = (path = "") => `https://numnumsbakery.com.au/shop${path}`;

/** "8 inch" <-> `?size=8-inch`, the link that opens a cake with a size chosen. */
export const sizeParam = (code: string) => code.replace(" ", "-");
export const sizeFromParam = (param: string | null) =>
  SELLABLE_SIZES.find((s) => sizeParam(s.code) === param)?.code ?? null;
