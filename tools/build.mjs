import { mkdir, writeFile, copyFile, cp } from "node:fs/promises";
import {
  business,
  navigation,
  metadata,
  products,
  pantryGoods,
  pantryCategories,
  makers,
  events,
} from "../data/site.mjs";
const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const link = (label, path, button = false) =>
  `<a class="${button ? "button" : "text-link"}" href="${esc(path)}">${esc(label)}</a>`;
const referencePhotos = {
  picnic: {
    file: "Boat Picnic 3.jpg",
    alt: "A boat picnic with blue ticking cushions, a wicker basket and plates of food",
    width: 1139,
    height: 790,
    caption: "Lake-day inspiration · Reference photography",
  },
  basket: {
    file: "Boat Picnic 2.jpeg",
    alt: "A wicker picnic basket, cheese, crackers and fruit on a wooden boat beside the lake",
    width: 387,
    height: 516,
    caption: "Picnic inspiration · Illustrative photo",
  },
  cheese: {
    file: "Meat and Cheese 2.webp",
    alt: "Sliced salami, assorted cheeses, crackers and red grapes with sprigs of herbs",
    width: 480,
    height: 480,
    caption: "Illustrative photo · Final provisions photography to come",
  },
  provisions: {
    file: "Meat and Cheese.avif",
    alt: "Sliced cured meats and assorted cheeses arranged in a wooden tray",
    width: 1920,
    height: 1920,
    caption: "Illustrative photo · Final provisions photography to come",
  },
  downtown: {
    file: "DT white bear lake.avif",
    alt: "Brick sidewalk, storefronts and flowers in downtown White Bear Lake",
    width: 1000,
    height: 1334,
    caption: "Around town · White Bear Lake",
  },
  lake: {
    file: "White Bear Lake.jpg",
    alt: "A waterfront pier and docks beneath a pink and blue sky at White Bear Lake",
    width: 2048,
    height: 683,
    caption: "White Bear Lake · Photo credit: Eric Vermilyea Photography",
  },
};
const referencePhoto = (key, style = "") => {
  const image = referencePhotos[key];
  const hero = style.includes("hero-photo");
  return `<figure class="editorial-photo ${esc(style)} photo-${key}">
    <img src="/assets/images/general/${encodeURIComponent(image.file)}"
      alt="${esc(image.alt)}" width="${image.width}" height="${image.height}"
      ${hero ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
    <figcaption>${esc(image.caption)}</figcaption>
  </figure>`;
};
const placeholder = (label, style = "") => {
  const photoKeys = {
    "A picnic, thoughtfully packed": "picnic",
    "Provisions for a day by the lake": "cheese",
    "The provisions collection": "provisions",
    "Life beside a Minnesota lake": "lake",
  };
  if (photoKeys[label]) return referencePhoto(photoKeys[label], style);
  return `<div class="photo-placeholder ${style}" role="img" aria-label="Photography placeholder: ${esc(label)}">
    <span class="placeholder-detail" aria-hidden="true"></span>
    <span>${esc(label)}<small>Photography to come</small></span>
  </div>`;
};
const intro = (label, title, paragraphs) => `<section class="page-intro wrap">
    <p class="eyebrow">${label}</p>
    <h1>${title}</h1>${paragraphs.map((p) => `<p>${p}</p>`).join("")}</section>`;
const announcement = () => `<div class="announcement">
    <p class="eyebrow">Coming Spring 2027</p>
    <h3>Our first season is in the making.</h3>
    <p>We look forward to seeing you around town.</p>
    </div>`;
export function upcomingEvents(records = events, now = Date.now()) {
  return records
    .filter(
      (e) =>
        e.status === "confirmed" &&
        Number.isFinite(Date.parse(e.start)) &&
        Date.parse(e.end || e.start) >= now,
    )
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}
const safeUrl = (value) => {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? esc(url.href) : "";
  } catch {
    return "";
  }
};
const eventList = (limit = Infinity) => {
  const entries = upcomingEvents().slice(0, limit);
  const fmt = new Intl.DateTimeFormat("en-US", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "America/Chicago",
  });
  return entries.length
    ? `<div class="event-list">${entries
        .map(
          (e) => `<article class="announcement">
    <h3>${esc(e.name)}</h3>
    <p>
    <time datetime="${esc(e.start)}">${esc(fmt.format(new Date(e.start)))}</time>${e.end ? ` – ${esc(fmt.format(new Date(e.end)))}` : ""} (Central Time)</p>
    <p>${esc(e.location)}${e.address ? ` · ${esc(e.address)}` : ""}</p>
    <p>${esc(e.description)}</p>${e.recurrence ? `<p>${esc(e.recurrence)}</p>` : ""}${safeUrl(e.directions) ? link("Directions", safeUrl(e.directions)) : ""} ${safeUrl(e.website) ? link("Event details", safeUrl(e.website)) : ""}</article>`,
        )
        .join("")}</div>`
    : announcement();
};
const photo = (item) =>
  item.photo?.src
    ? `<img src="${esc(item.photo.src)}" alt="${esc(item.photo.alt)}" width="${Number(item.photo.width)}" height="${Number(item.photo.height)}" loading="lazy">`
    : "";
const productList = (records) =>
  `<div class="collection-grid">${records
    .filter((p) => p.status === "confirmed")
    .map(
      (p) => `<article>${photo(p)}<h2>${esc(p.name)}</h2>
    <p>${esc(p.description)}</p>
    <dl>${[
      ["Price", p.price],
      ["Serving size", p.servingSize],
      ["Ingredients", p.ingredients?.join(", ")],
      ["Allergens", p.allergens?.join(", ")],
      ["Storage", p.storage],
      ["Availability", p.availability],
      ["Lovely for", p.occasions?.join(", ")],
    ]
      .filter(([, v]) => v)
      .map(
        ([k, v]) => `<dt>${k}</dt>
    <dd>${esc(v)}</dd>`,
      )
      .join("")}</dl>
    </article>`,
    )
    .join("")}</div>`;
const signup = () => `<section class="newsletter wrap" id="stay-connected">
    <div class="double-frame">
    <p class="eyebrow">A NOTE FOR THE SEASON</p>
    <h2>The Market Letter</h2>
    <p>A little note from Walter Hughes, filled with good things to eat, market dates, new provisions and simple pleasures for the season.</p>
    <p class="signup-state">Email signup is coming soon.</p>
    <p class="fine">Good things are worth sharing.</p>
    </div>
    </section>`;
const home = () => `
<section class="hero wrap">
    <div>
    <p class="eyebrow">WHITE BEAR LAKE, MINNESOTA</p>
    <h1>Packed for<br>the day.</h1>
    <p class="lead">Thoughtfully gathered provisions from Minnesota and Wisconsin, for wherever the day may take you.</p>${link("Explore the Provisions", "/provisions", true)}<p class="fine hero-note">Locally gathered. Thoughtfully packed. Good to share.</p>
    <p class="launch">Coming Spring 2027</p>
    </div>${placeholder("A picnic, thoughtfully packed", "hero-photo")}</section>
<div class="ticking" aria-hidden="true">
    </div>
<section class="brand-intro wrap" id="our-table">
    <p class="eyebrow">A LITTLE SOMETHING GOOD</p>
    <h2>Good food for the good days.</h2>
    <p>We believe some of life's loveliest moments happen around good food. A picnic by the lake, an afternoon with friends, or an ordinary Tuesday made a little more special.</p>
    <p>Walter Hughes brings together thoughtfully selected regional goods and small-batch favorites, ready to enjoy wherever life takes you.</p>${link("Our Story", "/our-story")}</section>
<section class="collection wrap" id="provisions">
    <p class="eyebrow">GOOD THINGS, GATHERED</p>
    <h2>From our market to your table.</h2>
    <div class="collection-grid">${[
      [
        "The Provisions",
        "Good food, packed and ready for the day's adventures.",
        "Explore the Boxes",
        "/provisions",
        "Provisions for a day by the lake",
      ],
      [
        "The Pantry",
        "Small-batch favorites worth keeping on hand.",
        "Explore the Pantry",
        "/pantry",
        "A well-stocked pantry",
      ],
      [
        "Our Makers",
        "Good things from good people, close to home.",
        "Meet the Makers",
        "/our-makers",
        "Regional craftsmanship",
      ],
    ]
      .map(
        ([
          title,
          copy,
          cta,
          path,
          label,
        ]) => `<article>${placeholder(label)}<h3>${title}</h3>
    <p>${copy}</p>${link(cta, path)}</article>`,
      )
      .join("")}</div>
    </section>
<section class="regional wrap split">${placeholder("Life beside a Minnesota lake")}<div>
    <p class="eyebrow">MINNESOTA &amp; WISCONSIN</p>
    <h2>Rooted close to home.</h2>
    <p>From the dairy farms of Wisconsin to the small-batch makers of Minnesota, we gather some of our favorite things from the places we call home.</p>
    <p>Good food. Good people. A little closer to home.</p>${link("Meet Our Makers", "/our-makers")}</div>
    </section>
<section class="markets blue">
    <div class="wrap split">
    <div>
    <p class="eyebrow">AROUND TOWN</p>
    <h2>See you at the market.</h2>
    <p>Find us at local markets and neighborhood gatherings throughout the White Bear Lake area.</p>${link("Find Us", "/find-us")}</div>
    <div>${referencePhoto("downtown")}${eventList(3)}</div>
    </div>
    </section>${signup()}`;
const pages = {
  "/": home,
  "/our-story": () => `${intro("OUR STORY", "A good thing, close to home.", [
    "Walter Hughes Provisions was born from a love of good food, life by the lake and the simple pleasure of bringing people together.",
    "Inspired by our life in White Bear Lake, Minnesota, we wanted to create something that made everyday moments a little more special. Something to take along for an afternoon on the water, a picnic in the park or an impromptu gathering with friends.",
    "We thoughtfully gather meats, cheeses, crackers and other favorites from makers throughout Minnesota and Wisconsin, alongside a collection of our own small-batch pantry goods.",
  ])}<section class="wrap split story-section">${placeholder("Walter the bear & Hughes the bunny")}<div>
    <h2>What's in a name?</h2>
    <p>Walter Hughes takes its name from two particularly special members of our household — Walter, our youngest daughter's beloved bear, and Hughes, our oldest daughter's bunny.</p>
    <p>A little piece of our family, and a reminder of the simple things that make life good.</p>
    <p>From our family to yours, we're glad you're here.</p>
    <p class="fine">Our collection is taking shape for Spring 2027.</p>
    </div>
    </section>`,
  "/provisions": () =>
    `${intro("THE PROVISIONS", "Good things to take along.", ["For days spent on the lake, afternoons in the park and all the little moments in between.", "Our provisions boxes bring together thoughtfully selected meats, cheeses, crackers and accompaniments, featuring goods from Minnesota and Wisconsin.", "Gathered with care and packed for the day.", "No preparation required. Just find a lovely place to enjoy."])}<section class="wrap preview">${
      products.some((p) => p.status === "confirmed")
        ? productList(products)
        : `${placeholder("The provisions collection")}<div class="picnic-note">${referencePhoto("basket")}<div class="double-frame">
    <p class="eyebrow">A PREVIEW OF WHAT’S TO COME</p>
    <h2>Packed with good things.</h2>
    <p>Our provisions boxes are being thoughtfully assembled for an anticipated Spring 2027 launch. Final selections, serving sizes, prices, ingredients, allergens and storage instructions will be shared when confirmed.</p>
    <p>Products are not yet available to purchase.</p>
    </div></div>`
    }</section>`,
  "/pantry": () =>
    `${intro("THE PANTRY", "A well-stocked pantry.", ["A little something sweet, something to share and something worth saving for later.", "Our pantry collection is filled with small-batch favorites, thoughtfully made for everyday enjoyment.", "Lovely to give, lovely to keep, and always good to have on hand."])}<section class="wrap preview">${
      pantryGoods.some((p) => p.status === "confirmed")
        ? productList(pantryGoods)
        : `${placeholder("Small-batch pantry favorites")}<div class="double-frame">
    <p class="eyebrow">ANTICIPATED FOR SPRING 2027</p>
    <h2>Something lovely to keep.</h2>
    <ul class="pantry-categories">${pantryCategories.map((c) => `<li>${c}</li>`).join("")}</ul>
    <p>These are anticipated categories, not available products. Our final collection and product information will be shared when confirmed.</p>
    </div>`
    }</section>`,
  "/our-makers": () =>
    `${intro("OUR MAKERS", "Good people. Good food.", ["Behind every good provision is someone who cares about how it's made.", "We're proud to gather goods from farmers, artisans and small businesses throughout Minnesota and Wisconsin, celebrating the people who make this part of the country such a wonderful place to call home.", "From farmstead cheeses to thoughtfully crafted meats and artisan crackers, meet the makers behind the things we love."])}<section class="wrap preview">${
      makers.some((m) => m.status === "confirmed")
        ? `<div class="collection-grid">${makers
            .filter((m) => m.status === "confirmed")
            .map(
              (m) => `<article>${photo(m)}<h2>${esc(m.name)}</h2>
    <p>${esc(m.city)}, ${esc(m.state)}</p>
    <p>${esc(m.story)}</p>
    <p>${esc(m.featuredProducts?.join(", "))}</p>${safeUrl(m.website) ? link("Visit the maker", safeUrl(m.website)) : ""}</article>`,
            )
            .join("")}</div>`
        : `<div class="double-frame">
    <p class="eyebrow">CLOSE TO HOME</p>
    <h2>A collection in the making.</h2>
    <p>We are assembling our Minnesota and Wisconsin maker collection for Spring 2027. Confirmed makers and their stories will be introduced here as our plans take shape.</p>
    <p>No supplier partnerships have been announced.</p>
    </div>`
    }</section>`,
  "/find-us":
    () => `${intro("AROUND TOWN", "See you around town.", ["There's something special about a morning at the farmers market or a summer evening spent wandering through town.", "You'll find Walter Hughes at local markets, seasonal gatherings and neighborhood events throughout the White Bear Lake area.", "<strong>Our first season begins Spring 2027.</strong>", "Come for something good to eat, stay for a little conversation, and take something lovely along for the day."])}<section class="wrap preview">${referencePhoto("downtown")}${eventList()}<p class="fine">Spring 2027 is our anticipated launch. Market appearances will be listed only after confirmation; no dates or locations are currently announced.</p>
    </section>`,
  "/contact":
    () => `${intro("SAY HELLO", "A little closer to home.", ["Walter Hughes Provisions is taking shape in White Bear Lake, Minnesota, for an anticipated Spring 2027 launch."])}<section class="wrap prose">
    <h2>Stay connected.</h2>
    <p>For now, follow along on Instagram for updates from Walter Hughes.</p>${link("Walter Hughes on Instagram", business.instagram)}<p>Additional contact details will be shared when available. We have not announced a storefront or visiting hours.</p>
    </section>`,
  "/faq": () =>
    `${intro("A FEW GOOD QUESTIONS", "Good to know.", ["A few details about what we’re planning for Spring 2027."])}<section class="wrap faqs">${[
      [
        "What are provisions boxes?",
        "Our planned refrigerated boxes bring together regional meats, cheeses, crackers and accompaniments for days on the lake, picnics and everyday gatherings. Final box selections and serving sizes are forthcoming.",
      ],
      [
        "When will Walter Hughes launch?",
        "Our anticipated launch is Spring 2027. Products are not yet available for purchase.",
      ],
      [
        "Where will I find Walter Hughes?",
        "We anticipate local markets and community gatherings in the White Bear Lake area. No appearances are confirmed yet. Confirmed dates will be shared on our Find Us page.",
      ],
      [
        "Where will the food come from?",
        "Our focus is Minnesota and Wisconsin meats, cheeses, crackers and accompaniments. Our maker collection is being assembled; supplier partnerships have not yet been announced.",
      ],
      [
        "What is planned for The Pantry?",
        "Anticipated categories include preserves, chocolate bark, candied nuts and cookies. Final products, availability and pricing are forthcoming.",
      ],
      [
        "Where can I find ingredient and allergen information?",
        "Confirmed ingredient and allergen information will accompany final product details before products become available. Dietary accommodation and cross-contact policies are forthcoming; no allergen-free claims are made.",
      ],
      [
        "How should provisions boxes be stored?",
        "The planned provisions boxes are refrigerated products and will need to be kept refrigerated. Product-specific storage, transport and use-by instructions will be provided with confirmed product information.",
      ],
    ]
      .map(
        ([q, a]) => `<details>
    <summary>${q}</summary>
    <p>${a}</p>
    </details>`,
      )
      .join("")}</section>`,
  "/privacy":
    () => `${intro("PRIVACY", "A note on your privacy.", ["This is a pre-launch informational website for Walter Hughes Provisions LLC."])}<section class="wrap prose">
    <h2>What this website currently does</h2>
    <p>This version has no contact form, active email signup, checkout, analytics scripts or advertising scripts. It does not ask you to submit personal information and does not set application cookies or use browser storage.</p>
    <h2>Fonts and external links</h2>
    <p>Fonts are requested from Google Fonts. Loading these fonts connects your browser to Google’s servers and sends network information such as your IP address. You can read <a href="https://policies.google.com/privacy">Google’s privacy policy</a> for its practices.</p>
    <p>Links to Instagram take you to an external service with its own privacy practices.</p>
    <h2>Hosting and future updates</h2>
    <p>Hosting services may process technical request information. The production hosting configuration, applicable logging and retention details, and a privacy contact still require confirmation. This notice will need to be completed before launch.</p>
    <p>The Market Letter is not accepting email addresses. Before signup is enabled, we will identify the email service and provide appropriate collection, consent, unsubscribe and privacy information.</p>
    </section>`,
};
// Shared editorial sidebar: static HTML, no additional runtime or packages.
function sidebar(path) {
  const notes = {
    "/": [
      "A season in the making",
      "Good things are taking shape in White Bear Lake. Our first season is anticipated for Spring 2027.",
    ],
    "/our-story": [
      "From our family to yours",
      "Inspired by life beside the lake, everyday hospitality, and two very special stuffed animals.",
    ],
    "/provisions": [
      "A little planning ahead",
      "Final box selections, serving sizes and product details will be shared before our anticipated Spring 2027 launch.",
    ],
    "/pantry": [
      "Worth keeping on hand",
      "Preserves, chocolate bark, candied nuts and cookies are anticipated categories. The final collection is still in the making.",
    ],
    "/our-makers": [
      "Close to home",
      "Our Minnesota and Wisconsin maker collection is being assembled. Confirmed makers will be introduced here.",
    ],
    "/find-us": [
      "Around town",
      "Our first market season is anticipated for Spring 2027. Confirmed appearances will be announced here.",
    ],
    "/contact": [
      "Keep in touch",
      "Follow our supplied Instagram link for news as Walter Hughes takes shape. Additional contact details are forthcoming.",
    ],
    "/faq": [
      "A few things to know",
      "Product details and policies are still taking shape. We will share confirmed information before products become available.",
    ],
    "/privacy": [
      "Your information",
      "The Market Letter is not collecting email addresses. Signup will open only after its integration and disclosures are ready.",
    ],
  };
  const [heading, note] = notes[path] || notes["/"];
  const links = [
    ["Home", "/"],
    ...navigation,
    ["Contact", "/contact"],
    ["FAQs", "/faq"],
    ["Privacy Policy", "/privacy"],
  ];
  return `<aside class="page-sidebar" aria-label="Explore Walter Hughes">
    <div class="sidebar-sticky">
    <nav class="sidebar-navigation" aria-label="Explore the market">
    <h2>Explore the market</h2>
    <ul>${links
      .map(
        ([label, url]) => `<li>
    <a href="${url}"${path === url ? ' aria-current="page"' : ""}>${label}</a>
    </li>`,
      )
      .join("")}</ul>
    </nav>
    <section class="sidebar-note">
    <p class="eyebrow">A LITTLE NOTE</p>
    <h2>${heading}</h2>
    <p>${note}</p>${link("Find Us", "/find-us")}</section>
    <div class="sidebar-social">
    <p class="eyebrow">FOLLOW ALONG</p>${link("Instagram", business.instagram)}<p class="fine">White Bear Lake, Minnesota</p>
    </div>
    </div>
    </aside>`;
}
function shell(path, body, notFound = false) {
  const [title, description] = metadata[path] || [
    "Page Not Found | Walter Hughes Provisions",
    "This page could not be found.",
  ];
  const origin = business.canonicalOrigin;
  if (origin && !/^https:\/\/[^/]+$/.test(origin))
    throw Error("SITE_ORIGIN must be an HTTPS origin without a trailing slash");
  const canonical =
    origin && !notFound ? `${origin}${path === "/" ? "/" : path}` : "";
  return `<!doctype html>
    <html lang="en">
    <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <meta name="theme-color" content="#E6E0CF">
    <meta name="robots" content="noindex, nofollow">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:site_name" content="Walter Hughes Provisions">${
      canonical
        ? `<link rel="canonical" href="${canonical}">
    <meta property="og:url" content="${canonical}">`
        : ""
    }<meta name="twitter:card" content="summary">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Montserrat:wght@400;500;600&display=swap">
    <link rel="stylesheet" href="/styles.css">
    <script src="/scripts.js" defer>
    </script>
    </head>
    <body>
    <a class="skip-link" href="#main">Skip to content</a>
    <div class="launch-banner">White Bear Lake, Minnesota <span aria-hidden="true">·</span> Coming Spring 2027</div>
    <header class="site-header wrap">
    <a class="wordmark" href="/" aria-label="Walter Hughes Provisions home">WALTER HUGHES<span>PROVISIONS</span>
    </a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="navigation">Menu <span aria-hidden="true">+</span>
    </button>
    <nav id="navigation" aria-label="Main navigation">${navigation.map(([label, url]) => `<a href="${url}"${path === url ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
    </header>
    <div class="page-layout">
    <main id="main">${body}</main>${sidebar(path)}</div>
    <footer class="site-footer">
    <div class="wrap footer-grid">
    <div>
    <a class="wordmark" href="/">WALTER HUGHES<span>PROVISIONS</span>
    </a>
    <p class="footer-tagline">Packed for the day.</p>
    <p class="fine">White Bear Lake, Minnesota · Est. 2026</p>
    </div>
    <nav aria-label="The Market">
    <h2>The Market</h2>${navigation
      .slice(0, 4)
      .map(([l, p]) => `<a href="${p}">${l}</a>`)
      .join("")}</nav>
    <nav aria-label="Around Town">
    <h2>Around Town</h2>${[
      ["Find Us", "/find-us"],
      ["Contact", "/contact"],
      ["FAQs", "/faq"],
      ["Instagram", business.instagram],
    ]
      .map(([l, p]) => `<a href="${p}">${l}</a>`)
      .join("")}</nav>
    </div>
    <div class="wrap footer-bottom">
    <small>© ${new Date().getFullYear()} Walter Hughes Provisions LLC</small>
    <a href="/privacy">Privacy Policy</a>
    </div>
    </footer>
    </body>
    </html>`;
}
await mkdir("dist", { recursive: true });
for (const [path, render] of Object.entries(pages)) {
  const html = shell(path, render());
  const folder = path === "/" ? "dist" : `dist${path}`;
  await mkdir(folder, { recursive: true });
  await writeFile(`${folder}/index.html`, html);
  if (path === "/") await writeFile("index.html", html);
}
await writeFile(
  "dist/404.html",
  shell(
    "/404",
    intro("A LITTLE DETOUR", "This page wandered off.", [
      "Let’s get you back to something good.",
    ]) +
      `<div class="wrap preview">${link("Back to the market", "/", true)}</div>`,
    true,
  ),
);
for (const file of ["styles.css", "scripts.js"])
  await copyFile(file, `dist/${file}`);
// Copy public assets only. Never copy briefs, reports, source data, font licenses or private originals.
await cp("assets", "dist/assets", {
  recursive: true,
  filter: (src) =>
    !src.endsWith(".md") && !src.endsWith(".gitkeep") && !src.endsWith(".pdf"),
});
await writeFile("dist/robots.txt", "User-agent: *\nDisallow: /\n");
await writeFile(
  "dist/_headers",
  "/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n",
);
await writeFile("dist/_redirects", "/index.html / 301\n");
await writeFile(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${
      business.canonicalOrigin
        ? Object.keys(pages)
            .map(
              (p) => `<url>
    <loc>${esc(business.canonicalOrigin)}${p}</loc>
    </url>`,
            )
            .join("")
        : ""
    }</urlset>`,
);
console.log(
  `Built ${Object.keys(pages).length} pages and 404 in dist/. Staging noindex enabled. ${business.canonicalOrigin ? "Canonical URLs configured." : "Canonical URLs omitted: verified SITE_ORIGIN not supplied."}`,
);
