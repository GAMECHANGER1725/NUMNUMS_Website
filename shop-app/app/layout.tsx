import type { Metadata } from "next";
import Script from "next/script";
import { Cormorant_Garamond, Jost, Dancing_Script } from "next/font/google";
import "./globals.css";
import { STORES, SHOP_PHONE } from "@/lib/cart";

/**
 * The same GTM container the static site loads, so the shop's funnel lands in
 * the same property rather than a second one nobody reads. Until this went in,
 * the app fired nothing at all: no view_item, no add_to_cart, no purchase — the
 * only part of the site that can take money was the only part reporting
 * nothing.
 *
 * `afterInteractive` deliberately: this is a checkout, and a tag manager must
 * never sit in front of the first paint of a page someone is trying to pay on.
 * Since 2026-12-14 (speed pass) gtm.js itself loads on the first interaction
 * or ~5s after load, like the static pages; events pushed before then wait in
 * dataLayer and GTM replays them. /thank-you and /cart load it at once, so
 * `purchase` cannot be lost to a customer who closes the tab quickly, and
 * `begin_checkout` cannot lose the race with the Stripe redirect when the
 * first tap on the cart page is Pay.
 * The site CSP already allows googletagmanager.com, and /shop/* inherits it.
 */
const GTM_ID = "GTM-NM5H6SSZ";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  style: ["normal"],
  display: "swap",
});

/*
 * The italic is its own instance so it is NOT preloaded: it is only used for
 * product-page review quotes and one sign-up line, never above the fold on
 * /shop, and its preload competed with the CSS on every first load (speed
 * pass, 2026-12-14). Same family name, so the browser merges the faces and
 * `font-style: italic` on var(--font-cormorant) still finds it.
 */
const cormorantItalic = Cormorant_Garamond({
  variable: "--font-cormorant-italic",
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic"],
  display: "swap",
  preload: false,
});

/**
 * The icing face. A third family is justified because it represents a physical
 * material — piped buttercream — rather than another voice in the interface.
 * It is used in exactly one place: the writing preview on the cake.
 */
const icing = Dancing_Script({
  variable: "--font-icing",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  preload: false,
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Order eggless cakes online | Num Num's Bakery",
  description:
    "Order a 100% eggless cake from Num Num's Bakery — pick your size and flavour, pay online, collect from Harris Park or Riverstone.",
  // The default for every shop page: cart, accounts, thank-you, not-found and
  // anything added later. Only /shop and the cake pages opt in to Google.
  robots: { index: false, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-AU"
      className={`${cormorant.variable} ${cormorantItalic.variable} ${jost.variable} ${icing.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d){w.dataLayer=w.dataLayer||[];w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var done=0,ev=['pointerdown','keydown','touchstart','scroll'];
function go(){if(done)return;done=1;ev.forEach(function(e){w.removeEventListener(e,go,true);});
var j=d.createElement('script');j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id=${GTM_ID}';d.head.appendChild(j);}
var p=location.pathname;if(p.indexOf("/thank-you")>-1||p.indexOf("/cart")>-1){go();return;}
ev.forEach(function(e){w.addEventListener(e,go,{capture:true,passive:true});});
function later(){setTimeout(function(){(w.requestIdleCallback||setTimeout)(go,{timeout:2000});},5000);}
if(d.readyState==='complete')later();else w.addEventListener('load',later);})(window,document);`}
        </Script>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {children}
        {/* The shop had no footer: after the last card a phone visitor had no
            address, phone or pickup rule, only the hamburger (customer walk,
            Vaidik 2026-12-14). One line, facts from lib/cart.ts only. */}
        <footer className="nn-shop-strip">
          Pickup only, from{" "}
          <a href={STORES[0].maps} target="_blank" rel="noopener">{STORES[0].label}</a> or{" "}
          <a href={STORES[1].maps} target="_blank" rel="noopener">{STORES[1].label}</a>.
          {" "}Call <a href={`tel:${SHOP_PHONE.tel}`}>{SHOP_PHONE.display}</a>
        </footer>
      </body>
    </html>
  );
}
