/* ============================================================
   ComfortNest — SITE CONFIG + PRODUCT DATA (single source)
   ------------------------------------------------------------
   Saara product data sirf YAHIN hai. Real photos / real prices
   aane par sirf isi file ko edit karna hai — pages khud update
   ho jayengi.

   PRICES: Abhi koi price invent NAHI ki gayi. Har product par
   site "Price on WhatsApp" dikhati hai. Jab asal retail price
   confirm ho jaye to product me  price: 1299  add kar dena —
   site khud "Rs 1,299" dikha degi.
   ============================================================ */

// ⚠️ NAYA NUMBER AANE PAR SIRF YE EK LINE BADALNI HAI:
const WHATSAPP_NUMBER = "923000000000"; // placeholder — naya business number yahan aayega (format: 92 + number, baghair 0 ke)

// Order backend (Google Apps Script web app URL).
// Khaali ("") ho to "Place Order" order ko WhatsApp par bhejta hai — site day 1 se kaam karti hai.
// Backend deploy ho jaye (backend-apps-script.js dekho) to us ka /exec URL yahan paste kar dena.
const ORDER_BACKEND_URL = "";

/* ---------------- Categories (isi order me — fixed) ---------------- */
const CATEGORIES = [
  { id: "bra-sets",        name: "Bra Sets",                    tagline: "Everyday comfort, all sizes" },
  { id: "night-dress",     name: "Night Dress / Nighty",        tagline: "Soft nights, better sleep" },
  { id: "thermal-suit",    name: "Thermal Suit",                tagline: "Winter warmth for the season" },
  { id: "boxers-mens",     name: "Boxers & Men's Cotton",       tagline: "Pure cotton essentials" },
  { id: "camisole-sports", name: "Lace Camisole & Sports Bra",  tagline: "Light, lacy & supportive" },
  { id: "shapewear",       name: "Shapewear",                   tagline: "Smooth, confident fit" }
];

/* ---------------- Products (12 demo — 2 per category) ----------------
   image: abhi DEMO tasveerein lagi hain (assets/products/cn-XX.jpg).
   Asal supplier photo aane par usi file ko replace kar dena — naam wahi rahe.
--------------------------------------------------------------------- */
const PRODUCTS = [
  /* --- Bra Sets --- */
  {
    id: "cn-01", name: "Everyday Comfort Front-Button Bra", category: "bra-sets",
    sizes: ["32", "34", "36", "38", "40"], badge: "BEST SELLER", tone: 1, image: "assets/products/cn-01.jpg?v=2",
    desc: "Soft front-button comfort bra with wide straps. Easy to wear, gentle on skin — made for all-day comfort."
  },
  {
    id: "cn-02", name: "Premium Lace Padded Bra Set", category: "bra-sets",
    sizes: ["32", "34", "36", "38"], badge: "NEW", tone: 2, image: "assets/products/cn-02.jpg?v=2",
    desc: "Elegant lace detailing with light padding and a comfortable underband. Pretty, supportive and breathable."
  },
  /* --- Night Dress / Nighty --- */
  {
    id: "cn-03", name: "Cotton 2-Piece Night Dress Set", category: "night-dress",
    sizes: ["M", "L", "XL"], badge: "BEST SELLER", tone: 3, image: "assets/products/cn-03.jpg?v=2",
    desc: "Pure cotton two-piece night suit — top and trouser. Cool, loose and easy for a full night's rest."
  },
  {
    id: "cn-04", name: "Soft Satin Nighty", category: "night-dress",
    sizes: ["M", "L", "XL"], badge: "NEW", tone: 4, image: "assets/products/cn-04.jpg?v=2",
    desc: "Silky satin nighty with a soft fall and delicate straps. Light, smooth and lovely to wear."
  },
  /* --- Thermal Suit --- */
  {
    id: "cn-05", name: "Ladies Thermal Suit — Top & Trouser", category: "thermal-suit",
    sizes: ["M", "L", "XL"], badge: "", tone: 5, image: "assets/products/cn-05.jpg?v=2",
    desc: "Warm brushed-inner thermal set for the winter season. Snug fit that layers easily under clothes."
  },
  {
    id: "cn-06", name: "Men's Thermal Suit Set", category: "thermal-suit",
    sizes: ["M", "L", "XL", "XXL"], badge: "", tone: 6, image: "assets/products/cn-06.jpg?v=2",
    desc: "Full thermal set for men — warm inner layer for cold days and nights, soft against the skin."
  },
  /* --- Boxers & Men's Cotton --- */
  {
    id: "cn-07", name: "Men's Cotton Boxer Shorts — Pack of 2", category: "boxers-mens",
    sizes: ["M", "L", "XL", "XXL"], badge: "BEST SELLER", tone: 2, image: "assets/products/cn-07.jpg?v=2",
    desc: "Breathable pure-cotton boxers with a soft elastic waistband. Everyday comfort, pack of two."
  },
  {
    id: "cn-08", name: "Men's Cotton Trunks — Pack of 3", category: "boxers-mens",
    sizes: ["M", "L", "XL", "XXL"], badge: "", tone: 1, image: "assets/products/cn-08.jpg?v=2",
    desc: "Stretch-cotton trunks with a supportive fit. Value pack of three for daily wear."
  },
  /* --- Lace Camisole & Sports Bra --- */
  {
    id: "cn-09", name: "Lace Camisole Top", category: "camisole-sports",
    sizes: ["S", "M", "L"], badge: "NEW", tone: 4, image: "assets/products/cn-09.jpg?v=2",
    desc: "Delicate lace camisole with adjustable straps. Wear it on its own or as a soft inner layer."
  },
  {
    id: "cn-10", name: "Seamless Sports Bra", category: "camisole-sports",
    sizes: ["S", "M", "L", "XL"], badge: "", tone: 3, image: "assets/products/cn-10.jpg?v=2",
    desc: "Seamless, wire-free sports bra with removable pads. Support without digging in — gym or home."
  },
  /* --- Shapewear --- */
  {
    id: "cn-11", name: "High-Waist Tummy Control Shapewear", category: "shapewear",
    sizes: ["M", "L", "XL"], badge: "", tone: 5, image: "assets/products/cn-11.jpg?v=2",
    desc: "High-waist shaping brief that smooths the tummy and waist. Firm support, comfortable all day."
  },
  {
    id: "cn-12", name: "Lace Comfort Brief", category: "shapewear",
    sizes: ["M", "L", "XL"], badge: "NEW", tone: 6, image: "assets/products/cn-12.jpg?v=2",
    desc: "Soft lace comfort brief with a smooth waistband. Pretty, breathable and comfortable for daily wear."
  }
];

/* Helpers (pages inhen use karti hain) */
function cnCategoryName(id) {
  const c = CATEGORIES.find(x => x.id === id);
  return c ? c.name : id;
}
function cnProductById(id) {
  return PRODUCTS.find(p => p.id === id) || null;
}
function cnPriceHTML(p) {
  if (p.price && Number(p.price) > 0) {
    return '<span class="price">Rs ' + Number(p.price).toLocaleString("en-PK") + "</span>";
  }
  return '<span class="price price-wa">Price on WhatsApp</span>';
}
