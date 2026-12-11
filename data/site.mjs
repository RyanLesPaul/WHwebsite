export const business = {
  name: "Walter Hughes Provisions",
  legalName: "Walter Hughes Provisions LLC",
  location: "White Bear Lake, Minnesota",
  launch: "Spring 2027",
  instagram: "https://www.instagram.com/walterhughesprovisions/",
  canonicalOrigin: process.env.SITE_ORIGIN || "",
};
export const navigation = [
  ["Our Story", "/our-story"],
  ["The Provisions", "/provisions"],
  ["The Pantry", "/pantry"],
  ["Our Makers", "/our-makers"],
  ["Find Us", "/find-us"],
];
// Only confirmed records are rendered. Draft records belong outside this public data source.
// Product schema: status, name, photo {src,alt,width,height}, description, price,
// servingSize, ingredients[], allergens[], storage, availability, occasions[].
export const products = [];
export const pantryGoods = [];
// Maker schema: status, name, city, state, photo, story, featuredProducts[], website.
export const makers = [];
// Event schema: status, name, start/end (ISO with explicit offset), location,
// address, directions, website, description, recurrence. Display in America/Chicago.
export const events = [];
export const pantryCategories = [
  "Preserves",
  "Chocolate bark",
  "Candied nuts",
  "Cookies",
];
export const metadata = {
  "/": [
    "Walter Hughes Provisions | White Bear Lake, Minnesota",
    "Thoughtfully gathered provisions from Minnesota and Wisconsin. Discover regional meats, cheeses, small-batch pantry favorites and good things to take along. Coming Spring 2027 to White Bear Lake, Minnesota.",
  ],
  "/our-story": [
    "Our Story | Walter Hughes Provisions",
    "Meet the family inspiration behind Walter Hughes Provisions, a specialty provisions market taking shape in White Bear Lake for Spring 2027.",
  ],
  "/provisions": [
    "The Provisions | Walter Hughes Provisions",
    "A preview of thoughtfully gathered regional provisions boxes for lake days and everyday gatherings. Anticipated Spring 2027.",
  ],
  "/pantry": [
    "The Pantry | Walter Hughes Provisions",
    "Discover the inspiration for our anticipated pantry collection: preserves, chocolate bark, candied nuts and cookies. Coming Spring 2027.",
  ],
  "/our-makers": [
    "Our Makers | Walter Hughes Provisions",
    "Our Minnesota and Wisconsin maker collection is being assembled for Spring 2027. Meet the spirit behind our regional sourcing.",
  ],
  "/find-us": [
    "Find Us | Walter Hughes Provisions",
    "Our first market season is in the making for Spring 2027 in the White Bear Lake area. Confirmed appearances will be shared here.",
  ],
  "/contact": [
    "Contact | Walter Hughes Provisions",
    "Stay connected with Walter Hughes Provisions in White Bear Lake, Minnesota, ahead of our anticipated Spring 2027 launch.",
  ],
  "/faq": [
    "Frequently Asked Questions | Walter Hughes Provisions",
    "Learn about our planned provisions boxes, pantry collection, regional sourcing, launch timing and forthcoming product information.",
  ],
  "/privacy": [
    "Privacy | Walter Hughes Provisions",
    "Information about this pre-launch website, external links, and the current status of email signup and privacy disclosures.",
  ],
};
