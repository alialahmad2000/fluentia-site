/**
 * Link-preview copy for /checkout/<pkg> (WhatsApp / Telegram / X read it from the served HTML).
 * Read by src/content/seo.js (the tags) and scripts/og/render-checkout-og.mjs (the card).
 * NO price here: the card's price is read from the billing config when the PNG is generated.
 * `v` is the image version: WhatsApp caches a preview per image URL, so bump it after regenerating.
 */
export const CHECKOUT_OG_VERSION = 1;
export const CHECKOUT_OG = {
  asas: {
    name: "أساس · القروب الصغير",
    value: "8 حصص جماعية مباشرة شهرياً مع مدرب سعودي",
    bg: "#38bdf8", ink: "#060914", // sky
  },
  tamayuz: {
    name: "تميّز · قروب وحصص خاصة",
    value: "حصص جماعية مع 4 حصص فردية ومتابعة يومية",
    bg: "#ffb547", ink: "#060914", // dawn
  },
  private: {
    name: "التدريب الفردي",
    value: "حصتان فرديتان أسبوعياً على مقاس هدفك",
    bg: "#ff8f80", ink: "#060914", // ember
  },
  intensive: {
    name: "التدريب الفردي المكثّف",
    value: "12 حصة فردية و8 جلسات ممارسة شهرياً",
    bg: "#3ee08f", ink: "#060914", // mint
  },
};
