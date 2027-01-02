/** The catalogue: names and categories only, light enough to load anywhere. Designs are in ./index.ts */
export type Template = {
  slug: string;
  name: string;
  industry: string;
  style: string;
};
export type Category = { id: string; name: string; note: string; templates: Template[] };

const t = (slug: string, name: string, industry: string, style: string): Template => ({
  slug, name, industry, style,
});

export const categories: Category[] = [
  {
    id: "food",
    name: "Food & Drink",
    note: "Menus people read with their stomach.",
    templates: [
      t("saffron-table", "Saffron Table", "Restaurant", "Warm, editorial"),
      t("morning-batch", "Morning Batch", "Bakery", "Sunny, rounded"),
      t("velvet-hour", "Velvet Hour", "Cocktail bar", "Deco, low light"),
      t("ninefold-roasters", "Ninefold Roasters", "Coffee roaster", "Oversized, graphic"),
      t("popsmith", "Popsmith", "Ice pops, D2C", "Loud, playful"),
    ],
  },
  {
    id: "health",
    name: "Health & Care",
    note: "Calm first, then clear prices and an easy booking.",
    templates: [
      t("barkwell-vets", "Barkwell Vets", "Animal clinic", "Playful, photo-led"),
      t("brightline-dental", "Brightline Dental", "Dentist", "Clean, friendly"),
      t("halden-skin", "Halden Skin", "Skin clinic", "Soft, refined"),
      t("kindroom", "Kindroom", "Therapy", "Gentle, rounded"),
      t("stillwater-yoga", "Stillwater Yoga", "Yoga studio", "Airy, slow"),
    ],
  },
  {
    id: "property",
    name: "Homes & Property",
    note: "From a single room to a whole skyline.",
    templates: [
      t("aster-residences", "Aster Residences", "Luxury real estate", "Cinematic, gold"),
      t("loom-and-lintel", "Loom & Lintel", "Interior design", "Earthy, quiet"),
      t("commonplace", "Commonplace", "Co-living", "Bright, blocky"),
      t("girder-and-sons", "Girder & Sons", "Construction", "Heavy, industrial"),
      t("studio-ferro", "Studio Ferro", "Architecture", "Swiss, minimal"),
    ],
  },
  {
    id: "tech",
    name: "Tech & SaaS",
    note: "The product explains itself before the demo call.",
    templates: [
      t("tillo", "Tillo", "Fintech app", "Clear, precise"),
      t("fluxboard", "Fluxboard", "Analytics SaaS", "Bright, product-led"),
      t("parley", "Parley AI", "AI assistant", "Conversational, crisp"),
      t("palisade-security", "Palisade Security", "Cyber security", "Dark, watchful"),
      t("bytehook", "bytehook", "Developer tool", "Monospace, terminal"),
    ],
  },
  {
    id: "sport",
    name: "Sport & Fitness",
    note: "Timetables and passes with some energy in them.",
    templates: [
      t("cover-drive", "Cover Drive", "Cricket academy", "Sporting, interactive 3D"),
      t("ironhouse", "Ironhouse", "Gym", "Bold, high-energy"),
      t("sunday-strides", "Sunday Strides", "Running club", "Fast, slanted"),
      t("chalk-and-crux", "Chalk & Crux", "Climbing gym", "Chunky, colourful"),
      t("spoke-and-sparrow", "Spoke & Sparrow", "Bicycle shop", "Friendly, crafted"),
    ],
  },
  {
    id: "fashion",
    name: "Fashion & Beauty",
    note: "Shops where the product does the talking.",
    templates: [
      t("kickfold", "Kickfold", "Sneaker drops", "White gallery, loud shoes"),
      t("maison-noor", "Maison Noor", "Fashion shop", "Editorial, crafted"),
      t("ila-and-ore", "Ila & Ore", "Jewellery", "Dark, delicate"),
      t("good-fade", "Good Fade", "Barber shop", "Poster, classic"),
      t("petrichor-house", "Petrichor House", "Perfume", "Botanical, hushed"),
    ],
  },
  {
    id: "education",
    name: "Learning & Kids",
    note: "For parents, for students, and for both at once.",
    templates: [
      t("tiny-orchard", "Tiny Orchard", "Preschool", "Storybook, sunny"),
      t("brightpath-academy", "Brightpath Academy", "Tuition", "Playful, colourful"),
      t("commit-school", "Commit School", "Coding school", "Grid, graph paper"),
      t("quarter-rest", "Quarter Rest", "Music school", "Elegant, witty"),
      t("samvaad", "Samvaad", "Language classes", "Vivid, typographic"),
    ],
  },
  {
    id: "travel",
    name: "Travel & Stays",
    note: "Half the holiday is looking forward to it.",
    templates: [
      t("hotel-parasol", "Hotel Parasol", "Seaside hotel", "Postcard, sunlit"),
      t("treeline-treks", "Treeline Treks", "Trekking", "Alpine, layered"),
      t("slow-water", "Slow Water", "Houseboats", "Lush, unhurried"),
      t("offramp", "Offramp", "Campervan hire", "Sunset, retro"),
      t("darkfield", "Darkfield", "Stargazing camp", "Night, cosmic"),
    ],
  },
  {
    id: "creative",
    name: "Creative & Events",
    note: "Big nights, long films and good pictures.",
    templates: [
      t("long-take", "Long Take", "Film production", "Cinematic, stark"),
      t("halflight", "Halflight", "Photography", "Gallery, oversized"),
      t("pheras-and-co", "Pheras & Co", "Wedding planner", "Festive, rich"),
      t("static-bloom", "Static Bloom", "Flower guide and florist", "Botanical, colourful"),
      t("kitchen-table-radio", "Kitchen Table Radio", "Podcast", "Homely, retro"),
    ],
  },
  {
    id: "business",
    name: "Business & Industry",
    note: "Serious work that doesn't have to look dull.",
    templates: [
      t("northbound", "Northbound", "Logistics", "Industrial, moving"),
      t("quill-and-clause", "Quill & Clause", "Law firm", "Measured, classical"),
      t("tally-and-true", "Tally & True", "Accountants", "Fresh, plain-spoken"),
      t("sunfold", "Sunfold", "Solar energy", "Optimistic, bright"),
      t("torque-foundry", "Torque Foundry", "Manufacturing", "Blueprint, precise"),
    ],
  },
];

/** Larger commissions with their own 3D work. Priced apart from the catalogue above. */
export const premium: Category = {
  id: "premium-3d",
  name: "Premium 3D Experiences",
  note: "Real models, real light, and a page that moves around them.",
  templates: [
    t("karvane", "Karvane", "Supercars", "Dark, cinematic"),
    t("long-sunday", "Long Sunday", "Furniture", "Sunlit, storybook"),
    t("sevrin", "Sevrin", "Watchmaker", "Black, precise"),
    t("quire", "Quire", "Laptops", "Calm, hands-on"),
    t("saraab", "Saraab Air", "Airline, Dubai", "Aerial, golden hour"),
    t("tevanza-residence", "Tevanza Residence", "Real estate", "Tropical, walk-in"),
    t("aurel", "AUREL", "Motor yachts", "Nautical, cinematic"),
    t("orbital", "ORBITAL", "Aerospace", "Deep space, hands-on"),
  ],
};

export const templates = [...categories, premium].flatMap((c) => c.templates);

export const findTemplate = (slug: unknown) => templates.find((x) => x.slug === slug);
