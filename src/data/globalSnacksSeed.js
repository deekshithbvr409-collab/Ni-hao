import { slugify } from "../lib/utilities/format.js";
import {
  generateSnackSku,
  resolveCategorySkuCode,
} from "../lib/utilities/skuGenerator.js";

/**
 * PART 5: 15 Curated Countries of Origin
 */
export const SEED_COUNTRIES = [
  { code: "IND", name: "India", slug: "india", region: "South Asia", display_order: 1, description: "Regional Indian namkeen, bhujia, murukku, makhana, chikki, and shelf-stable traditional savouries." },
  { code: "KOR", name: "South Korea", slug: "south-korea", region: "East Asia", display_order: 2, description: "Authentic Korean instant ramen, Buldak spicy noodles, honey butter chips, seaweed snacks, and Choco Pie." },
  { code: "JPN", name: "Japan", slug: "japan", region: "East Asia", display_order: 3, description: "Japanese Pocky, matcha KitKat, senbei rice crackers, dry udon and soba noodles, and shelf-stable mochi." },
  { code: "USA", name: "USA", slug: "usa", region: "North America", display_order: 4, description: "Classic American chocolates, peanut butter cups, Cheetos, Pringles, Oreo, Takis Fuego, and snacks." },
  { code: "GBR", name: "United Kingdom", slug: "united-kingdom", region: "Europe", display_order: 5, description: "British Cadbury classics, McVitie's digestives, Walkers crisps, Jaffa Cakes, shortbread, and sweets." },
  { code: "GER", name: "Germany", slug: "germany", region: "Europe", display_order: 6, description: "German Haribo gummies, Ritter Sport squares, Kinder chocolates, Knoppers wafers, and packaged pretzels." },
  { code: "THA", name: "Thailand", slug: "thailand", region: "Southeast Asia", display_order: 7, description: "Thai crispy seaweed, dried mango, coconut chips, Tom Yum instant noodles, and spicy peanuts." },
  { code: "MEX", name: "Mexico", slug: "mexico", region: "North America", display_order: 8, description: "Mexican tortilla chips, chili-lime corn snacks, Takis, churro chips, and tamarind candies." },
  { code: "TUR", name: "Turkey", slug: "turkey", region: "Middle East & Europe", display_order: 9, description: "Turkish delight, dried apricots and figs, sesame crackers, and shelf-stable packaged baklava." },
  { code: "BEL", name: "Belgium", slug: "belgium", region: "Europe", display_order: 10, description: "Belgian Lotus Biscoff caramelized biscuits and spread, chocolate bars, wafers, and pralines." },
  { code: "CHN", name: "China", slug: "china", region: "East Asia", display_order: 11, description: "Packaged Chinese instant noodles, spicy snacks, rice crackers, and shelf-stable savoury treats." },
  { code: "FRA", name: "France", slug: "france", region: "Europe", display_order: 12, description: "French packaged butter biscuits, wafers, chocolates, and long-shelf-life dry patisserie snacks." },
  { code: "ITA", name: "Italy", slug: "italy", region: "Europe", display_order: 13, description: "Italian packaged biscotti, dry breadsticks, chocolates, hazelnut spreads, and savoury crackers." },
  { code: "IDN", name: "Indonesia", slug: "indonesia", region: "Southeast Asia", display_order: 14, description: "Indonesian instant noodles, cassava chips, wafer rolls, and packaged tropical fruit snacks." },
  { code: "MYS", name: "Malaysia", slug: "malaysia", region: "Southeast Asia", display_order: 15, description: "Malaysian prawn crackers, packaged instant noodles, coconut snacks, and imported biscuits." },
];

/**
 * PART 1: 15 Main Categories and All Subcategories
 * Note: Subcategory slugs are kept globally unique while preserving exact display names.
 */
const RAW_CATEGORY_TREE = [
  {
    name: "Chips & Crisps",
    slug: "chips-crisps",
    description: "Packaged potato, tortilla, corn, banana, rice, prawn, and multigrain crisps from around the world.",
    subcategories: [
      "Potato Chips",
      "Tortilla Chips",
      "Nachos",
      "Corn Chips",
      "Banana Chips",
      "Vegetable Chips",
      "Prawn Crackers",
      "Rice Chips",
      "Multigrain Chips",
      "Flavoured Chips",
      "Sweet Potato Chips",
    ],
  },
  {
    name: "Chocolates & Cocoa Treats",
    slug: "chocolates-cocoa-treats",
    description: "Imported chocolate bars, wafers, truffles, filled chocolates, and cocoa treats.",
    subcategories: [
      "Milk Chocolate",
      "Dark Chocolate",
      "White Chocolate",
      "Chocolate Bars",
      "Chocolate Wafers",
      "Filled Chocolates",
      "Chocolate Truffles",
      "Chocolate Bites",
      "Chocolate Coated Nuts",
      "Imported Chocolates",
      "Premium Chocolate",
    ],
  },
  {
    name: "Candies & Sweets",
    slug: "candies-sweets",
    description: "Shelf-stable gummies, jellies, sour candies, hard candies, toffees, and international sweets.",
    subcategories: [
      "Gummy Bears",
      "Jelly Candies",
      "Sour Candies",
      "Hard Candies",
      "Lollipops",
      "Toffees",
      "Chewy Candies",
      "Marshmallows",
      "Caramels",
      "Mints",
      "Fruit Candies",
      "International Sweets",
    ],
  },
  {
    name: "Biscuits, Cookies & Wafers",
    slug: "biscuits-cookies-wafers",
    description: "Packaged international cookies, butter biscuits, shortbread, crackers, and wafers.",
    subcategories: [
      "Chocolate Cookies",
      "Butter Cookies",
      "Cream Biscuits",
      "Sandwich Cookies",
      "Digestive Biscuits",
      "Shortbread",
      { name: "Chocolate Wafers", slug: "biscuits-chocolate-wafers" },
      "Vanilla Wafers",
      "Crackers",
      "Salted Biscuits",
      "International Cookies",
    ],
  },
  {
    name: "Nuts & Seeds",
    slug: "nuts-seeds",
    description: "Sealed roasted, salted, flavoured, and chocolate-coated nuts and seeds.",
    subcategories: [
      "Almonds",
      "Cashews",
      "Pistachios",
      "Peanuts",
      "Walnuts",
      "Hazelnuts",
      "Mixed Nuts",
      "Pumpkin Seeds",
      "Sunflower Seeds",
      "Roasted Nuts",
      "Flavoured Nuts",
      { name: "Chocolate Coated Nuts", slug: "nuts-chocolate-coated-nuts" },
    ],
  },
  {
    name: "Popcorn & Puffed Snacks",
    slug: "popcorn-puffed-snacks",
    description: "Packaged butter, caramel, and cheese popcorn, corn puffs, and rice puffs.",
    subcategories: [
      "Butter Popcorn",
      "Caramel Popcorn",
      "Cheese Popcorn",
      "Sweet Popcorn",
      "Corn Puffs",
      "Rice Puffs",
      "Cheese Balls",
      "Puffed Rice Snacks",
      "Flavoured Puffed Snacks",
    ],
  },
  {
    name: "Savoury & Spicy Snacks",
    slug: "savoury-spicy-snacks",
    description: "Pretzels, spicy mixtures, Indian namkeen, seaweed snacks, wasabi peas, and rice crackers.",
    subcategories: [
      "Pretzels",
      "Snack Mixes",
      "Spicy Mixtures",
      "Indian Namkeen",
      "Sev and Bhujia",
      "Roasted Chickpeas",
      "Rice Crackers",
      "Wasabi Peas",
      "Seaweed Snacks",
      "Cheese Bites",
      "Spicy Peanuts",
      "Savoury Crackers",
    ],
  },
  {
    name: "Traditional & Regional Snacks",
    slug: "traditional-regional-snacks",
    description: "Shelf-stable regional snacks including murukku, chakli, chikki, Japanese senbei, and Turkish delight.",
    subcategories: [
      "Indian Murukku",
      "Chakli",
      "Banana Wafers",
      "Chikki",
      "Japanese Senbei",
      "Japanese Rice Crackers",
      "Korean Seaweed Snacks",
      "Turkish Delight",
      { name: "Packaged Baklava", slug: "packaged-baklava" },
      "Regional Indian Snacks",
      "International Traditional Snacks",
    ],
  },
  {
    name: "Dried Fruits & Fruit Snacks",
    slug: "dried-fruits-fruit-snacks",
    description: "Dehydrated, freeze-dried, and preserved packaged fruits and fruit chips.",
    subcategories: [
      "Dried Mango",
      "Dried Pineapple",
      "Dried Strawberries",
      "Dried Cranberries",
      "Raisins",
      "Dates",
      "Dried Apricots",
      "Dried Figs",
      "Fruit Rolls",
      "Freeze-Dried Fruits",
      "Fruit Chips",
      "Dried Coconut",
    ],
  },
  {
    name: "Healthy & Protein Snacks",
    slug: "healthy-protein-snacks",
    description: "Packaged protein bars, granola bars, roasted makhana, trail mixes, and seed bars.",
    subcategories: [
      "Protein Bars",
      "Granola Bars",
      "Energy Bites",
      { name: "Multigrain Chips", slug: "healthy-multigrain-chips" },
      "Roasted Makhana",
      "Trail Mix",
      "Seed Bars",
      { name: "Roasted Chickpeas", slug: "healthy-roasted-chickpeas" },
      "Low-Sugar Packaged Snacks",
      "High-Protein Snack Mixes",
    ],
  },
  {
    name: "Instant Noodles & Packaged Ramen",
    slug: "instant-noodles-packaged-ramen",
    description: "Commercially packaged dry instant ramen, stir-fry noodles, cup noodles, udon, soba, and rice noodles.",
    subcategories: [
      "Korean Ramen",
      "Japanese Ramen",
      "Chinese Instant Noodles",
      "Thai Instant Noodles",
      "Indian Instant Noodles",
      "Cup Noodles",
      "Packaged Stir-Fry Noodles",
      "Dry Udon Noodles",
      "Dry Soba Noodles",
      "Rice Noodles",
      "Glass Noodles",
      "Vermicelli",
    ],
  },
  {
    name: "International Packaged Snacks",
    slug: "international-packaged-snacks",
    description: "Curated packaged snacks organized by international snacking tradition.",
    subcategories: [
      "Japanese Snacks",
      "Korean Snacks",
      "American Snacks",
      "British Snacks",
      "European Snacks",
      "Chinese Snacks",
      "Thai Snacks",
      "Mexican Snacks",
      "Turkish Snacks",
      "Indonesian Snacks",
      "Malaysian Snacks",
      "Middle Eastern Snacks",
    ],
  },
  {
    name: "Packaged Bakery & Dry Snacks",
    slug: "packaged-bakery-dry-snacks",
    description: "Commercially sealed, long-shelf-life rusks, biscotti, breadsticks, wafers, and dry biscuits.",
    subcategories: [
      "Packaged Rusks",
      "Cake Rusks",
      "Packaged Toast",
      "Dry Breadsticks",
      "Packaged Biscotti",
      "Long-Shelf-Life Snack Cakes",
      "Packaged Waffles",
      "Dry Crackers",
      "Shelf-Stable Biscuits",
    ],
  },
  {
    name: "Breakfast & Cereal Snacks",
    slug: "breakfast-cereal-snacks",
    description: "Shelf-stable cornflakes, granola, muesli, oats, cereal bars, and dry pancake mixes.",
    subcategories: [
      "Cornflakes",
      "Granola",
      "Muesli",
      "Oats",
      "Breakfast Cereal Bars",
      "Packaged Cereal Snacks",
      "Dry Pancake Mix",
      "Packaged Granola Clusters",
    ],
  },
  {
    name: "Packaged Snack Ingredients & Toppings",
    slug: "packaged-snack-ingredients-toppings",
    description: "Secondary category: shelf-stable spreads, nut butters, baking chocolate, and dry snack seasonings.",
    subcategories: [
      "Chocolate Chips",
      "Baking Chocolate",
      "Peanut Butter",
      "Chocolate Spread",
      "Hazelnut Spread",
      "Honey",
      "Dry Seasoning Mixes",
      "Popcorn Seasoning",
      { name: "Snack Dips", slug: "snack-dips-shelf-stable" },
      "Nut Butters",
    ],
  },
];

export const SEED_MAIN_CATEGORIES = RAW_CATEGORY_TREE.map((cat, idx) => ({
  name: cat.name,
  slug: cat.slug,
  description: cat.description,
  display_order: idx + 1,
  status: "active",
}));

export const SEED_SUBCATEGORIES = RAW_CATEGORY_TREE.flatMap((cat, catIdx) =>
  cat.subcategories.map((sub, subIdx) => {
    const name = typeof sub === "string" ? sub : sub.name;
    const slug = typeof sub === "string" ? slugify(sub) : sub.slug;
    return {
      name,
      slug,
      parent_slug: cat.slug,
      description: `${name} — shelf-stable packaged products under ${cat.name}.`,
      display_order: (catIdx + 1) * 100 + (subIdx + 1),
      status: "active",
    };
  }),
);

/**
 * PART 6: 18 Special Collections
 */
export const SEED_COLLECTIONS = [
  { name: "Korean Snack Collection", slug: "korean-snack-collection", collection_type: "country", is_featured: true, display_order: 1, description: "Packaged chips, Choco Pie, seaweed crisps, Pepero, and almonds from South Korea." },
  { name: "Japanese Snack Collection", slug: "japanese-snack-collection", collection_type: "country", is_featured: true, display_order: 2, description: "Pocky, matcha KitKat, senbei crackers, dry noodles, and ramune candies from Japan." },
  { name: "Korean Ramen Collection", slug: "korean-ramen-collection", collection_type: "theme", is_featured: true, display_order: 3, description: "Samyang Buldak, Nongshim Shin Ramyun, Chapagetti, Neoguri, and Ottogi Jin Ramen." },
  { name: "Spicy Snacks Collection", slug: "spicy-snacks-collection", collection_type: "flavour", is_featured: true, display_order: 4, description: "Fiery ramen, Takis Fuego, chili-lime corn snacks, wasabi peas, and Indian spicy mixtures." },
  { name: "Chocolate Lovers Collection", slug: "chocolate-lovers-collection", collection_type: "theme", is_featured: true, display_order: 5, description: "Imported milk, dark, wafer, and filled chocolates from USA, UK, Germany, Japan, and Belgium." },
  { name: "International Candy Collection", slug: "international-candy-collection", collection_type: "theme", is_featured: false, display_order: 6, description: "Haribo gummies, Skittles, Jolly Rancher, Ramune, tamarind, and fruit candies." },
  { name: "American Snack Collection", slug: "american-snack-collection", collection_type: "country", is_featured: false, display_order: 7, description: "Classic US pantry snacks: Reese's, Hershey's, Cheetos, Pringles, Oreo, and Pop-Tarts." },
  { name: "European Snack Collection", slug: "european-snack-collection", collection_type: "region", is_featured: false, display_order: 8, description: "British biscuits, German chocolates & pretzels, and Belgian Biscoff & pralines." },
  { name: "Asian Snack Collection", slug: "asian-snack-collection", collection_type: "region", is_featured: false, display_order: 9, description: "Packaged delicacies from South Korea, Japan, Thailand, and India." },
  { name: "Healthy Snack Collection", slug: "healthy-snack-collection", collection_type: "diet", is_featured: false, display_order: 10, description: "Roasted makhana, chickpeas, granola bars, dried fruits, and lightly roasted nuts." },
  { name: "Crunchy Snacks Collection", slug: "crunchy-snacks-collection", collection_type: "texture", is_featured: true, display_order: 11, description: "Crisps, rice crackers, tortilla chips, pretzels, murukku, chakli, and namkeen." },
  { name: "Premium Imported Snacks", slug: "premium-imported-snacks", collection_type: "tier", is_featured: true, display_order: 12, description: "Flagship imported chocolates, matcha treats, baklava, and Belgian confections." },
  { name: "Trending International Snacks", slug: "trending-international-snacks", collection_type: "merchandising", is_featured: true, display_order: 13, description: "Customer-favourite viral noodles, snacks, and imported classics." },
  { name: "New Arrivals", slug: "new-arrivals", collection_type: "merchandising", is_featured: true, display_order: 14, description: "Recently catalogued international packaged snacks and dry noodles." },
  { name: "Best Sellers", slug: "best-sellers", collection_type: "merchandising", is_featured: true, display_order: 15, description: "Most sought-after global packaged snacks and instant ramen." },
  { name: "Rare International Finds", slug: "rare-international-finds", collection_type: "merchandising", is_featured: false, display_order: 16, description: "Distinctive regional specialties from Japan, Korea, Turkey, Mexico, and Belgium." },
  { name: "Under ₹99", slug: "under-99", collection_type: "price", is_featured: false, display_order: 17, description: "Pocket-friendly international and regional snacks priced at ₹99 or below." },
  { name: "Mystery Snack Boxes", slug: "mystery-snack-boxes", collection_type: "bundle", is_featured: false, display_order: 18, description: "Curated multi-country packaged snack tasting boxes." },
];

/**
 * Verified Brands Referenced in Part 2
 */
export const SEED_BRANDS = [
  { name: "Samyang", slug: "samyang", country_of_origin: "South Korea", description: "South Korean instant noodle maker famed for the Buldak spicy ramen range." },
  { name: "Nongshim", slug: "nongshim", country_of_origin: "South Korea", description: "Leading South Korean food company behind Shin Ramyun, Chapagetti, and Neoguri." },
  { name: "Ottogi", slug: "ottogi", country_of_origin: "South Korea", description: "South Korean packaged food brand known for Jin Ramen." },
  { name: "Orion", slug: "orion", country_of_origin: "South Korea", description: "South Korean confectionery and snack maker behind Turtle Chips and Choco Pie." },
  { name: "Lotte", slug: "lotte", country_of_origin: "South Korea", description: "Korean snack and confectionery manufacturer known for Pepero." },
  { name: "Glico", slug: "glico", country_of_origin: "Japan", description: "Japanese confectionery company producing Pocky and Pretz biscuit sticks." },
  { name: "Nestlé", slug: "nestle", country_of_origin: "Japan", description: "Producer of regional Japanese KitKat varieties including Uji Matcha." },
  { name: "Hershey's", slug: "hersheys", country_of_origin: "USA", description: "American chocolate and confectionery maker producing Hershey's, Reese's, Twizzlers, and Jolly Rancher." },
  { name: "Frito-Lay", slug: "frito-lay", country_of_origin: "USA", description: "American packaged snack producer behind Cheetos." },
  { name: "Kellogg's", slug: "kelloggs", country_of_origin: "USA", description: "American packaged food maker producing Pringles and Pop-Tarts." },
  { name: "Barcel", slug: "barcel", country_of_origin: "Mexico", description: "Producer of rolled tortilla snack Takis." },
  { name: "Mondelez", slug: "mondelez", country_of_origin: "USA", description: "Global snack maker behind Oreo and Ritz." },
  { name: "Mars", slug: "mars", country_of_origin: "USA", description: "Confectionery maker behind Skittles, M&M's, and Maltesers." },
  { name: "Pepperidge Farm", slug: "pepperidge-farm", country_of_origin: "USA", description: "American baked snack producer known for Goldfish crackers." },
  { name: "General Mills", slug: "general-mills", country_of_origin: "USA", description: "Producer of Nature Valley granola bars." },
  { name: "Cadbury", slug: "cadbury", country_of_origin: "United Kingdom", description: "British chocolatier known for Dairy Milk and Flake." },
  { name: "Walkers", slug: "walkers", country_of_origin: "United Kingdom", description: "British potato crisps brand." },
  { name: "McVitie's", slug: "mcvities", country_of_origin: "United Kingdom", description: "British biscuit maker behind Digestive Biscuits, Hobnobs, and Jaffa Cakes." },
  { name: "Maynards Bassetts", slug: "maynards-bassetts", country_of_origin: "United Kingdom", description: "British confectionery maker known for Wine Gums." },
  { name: "Fox's", slug: "foxs", country_of_origin: "United Kingdom", description: "British biscuit manufacturer." },
  { name: "Haribo", slug: "haribo", country_of_origin: "Germany", description: "German gummy confectionery producer behind Goldbears and Happy Cola." },
  { name: "Ritter Sport", slug: "ritter-sport", country_of_origin: "Germany", description: "German square chocolate bar producer." },
  { name: "Storck", slug: "storck", country_of_origin: "Germany", description: "German confectionery maker producing Knoppers wafers." },
  { name: "Ferrero", slug: "ferrero", country_of_origin: "Germany", description: "Confectionery maker producing Kinder Chocolate and Kinder Bueno." },
  { name: "Bahlsen", slug: "bahlsen", country_of_origin: "Germany", description: "German biscuit maker behind Leibniz butter biscuits." },
  { name: "Tao Kae Noi", slug: "tao-kae-noi", country_of_origin: "Thailand", description: "Thai crispy roasted seaweed snack brand." },
  { name: "Haldiram's", slug: "haldirams", country_of_origin: "India", description: "Indian packaged namkeen, bhujia, and traditional snack brand." },
  { name: "Lotus Bakeries", slug: "lotus-bakeries", country_of_origin: "Belgium", description: "Belgian maker of Lotus Biscoff caramelized biscuits and spread." },
  { name: "Ni Hao Selections", slug: "ni-hao-selections", country_of_origin: "India", description: "Curated commercially packaged regional and international shelf-stable snacks." },
];

/**
 * PART 2: 113 International Packaged Products (A–J)
 * Priced in INR (mrp_inr / selling_price_inr) and set to `status: "active"`.
 * Ingredients, allergens, nutrition, dietary classification, and batch dates remain
 * unverified (`compliance_verified: false`, `diet_type: "not_applicable"`) until
 * verified manufacturer/supplier label data is recorded.
 */
const RAW_PRODUCTS = [
  // A. Korean Products – South Korea (18)
  { name: "Samyang Buldak Original Ramen", brand: "samyang", cat: "instant-noodles-packaged-ramen", sub: "korean-ramen", country: "South Korea", code: "KOR", pack: "Foil Pouch", mrp: 155, price: 139, col: ["korean-ramen-collection", "korean-snack-collection", "spicy-snacks-collection", "trending-international-snacks", "best-sellers"], best: true, trend: true, feat: true },
  { name: "Samyang Buldak Carbonara", brand: "samyang", cat: "instant-noodles-packaged-ramen", sub: "korean-ramen", country: "South Korea", code: "KOR", pack: "Foil Pouch", mrp: 165, price: 149, col: ["korean-ramen-collection", "korean-snack-collection", "spicy-snacks-collection", "trending-international-snacks", "best-sellers"], best: true, trend: true, feat: true },
  { name: "Samyang Buldak Cheese", brand: "samyang", cat: "instant-noodles-packaged-ramen", sub: "korean-ramen", country: "South Korea", code: "KOR", pack: "Foil Pouch", mrp: 165, price: 149, col: ["korean-ramen-collection", "korean-snack-collection", "spicy-snacks-collection"] },
  { name: "Samyang Buldak 2X Spicy", brand: "samyang", cat: "instant-noodles-packaged-ramen", sub: "korean-ramen", country: "South Korea", code: "KOR", pack: "Foil Pouch", mrp: 169, price: 149, col: ["korean-ramen-collection", "korean-snack-collection", "spicy-snacks-collection", "trending-international-snacks"], trend: true },
  { name: "Nongshim Shin Ramyun", brand: "nongshim", cat: "instant-noodles-packaged-ramen", sub: "korean-ramen", country: "South Korea", code: "KOR", pack: "Foil Pouch", mrp: 125, price: 115, col: ["korean-ramen-collection", "korean-snack-collection", "spicy-snacks-collection", "best-sellers"], best: true, feat: true },
  { name: "Nongshim Shin Ramyun Black", brand: "nongshim", cat: "instant-noodles-packaged-ramen", sub: "korean-ramen", country: "South Korea", code: "KOR", pack: "Foil Pouch", mrp: 199, price: 179, col: ["korean-ramen-collection", "korean-snack-collection", "premium-imported-snacks"] },
  { name: "Nongshim Chapagetti", brand: "nongshim", cat: "instant-noodles-packaged-ramen", sub: "packaged-stir-fry-noodles", country: "South Korea", code: "KOR", pack: "Foil Pouch", mrp: 140, price: 125, col: ["korean-ramen-collection", "korean-snack-collection", "asian-snack-collection"] },
  { name: "Nongshim Neoguri", brand: "nongshim", cat: "instant-noodles-packaged-ramen", sub: "korean-ramen", country: "South Korea", code: "KOR", pack: "Foil Pouch", mrp: 135, price: 119, col: ["korean-ramen-collection", "korean-snack-collection", "spicy-snacks-collection"] },
  { name: "Ottogi Jin Ramen Spicy", brand: "ottogi", cat: "instant-noodles-packaged-ramen", sub: "korean-ramen", country: "South Korea", code: "KOR", pack: "Foil Pouch", mrp: 110, price: 99, col: ["korean-ramen-collection", "korean-snack-collection", "spicy-snacks-collection", "under-99"] },
  { name: "Ottogi Jin Ramen Mild", brand: "ottogi", cat: "instant-noodles-packaged-ramen", sub: "korean-ramen", country: "South Korea", code: "KOR", pack: "Foil Pouch", mrp: 110, price: 99, col: ["korean-ramen-collection", "korean-snack-collection", "asian-snack-collection", "under-99"] },
  { name: "Korean Honey Butter Chips", brand: "ni-hao-selections", cat: "chips-crisps", sub: "flavoured-chips", country: "South Korea", code: "KOR", pack: "Foil Pouch", mrp: 249, price: 225, col: ["korean-snack-collection", "crunchy-snacks-collection", "trending-international-snacks", "asian-snack-collection"], trend: true, feat: true },
  { name: "Orion Turtle Chips", brand: "orion", cat: "chips-crisps", sub: "corn-chips", country: "South Korea", code: "KOR", pack: "Foil Pouch", mrp: 199, price: 179, col: ["korean-snack-collection", "crunchy-snacks-collection", "trending-international-snacks"], trend: true },
  { name: "Orion Choco Pie", brand: "orion", cat: "packaged-bakery-dry-snacks", sub: "long-shelf-life-snack-cakes", country: "South Korea", code: "KOR", pack: "Box", mrp: 160, price: 145, col: ["korean-snack-collection", "chocolate-lovers-collection", "best-sellers"], best: true },
  { name: "Lotte Pepero Chocolate Sticks", brand: "lotte", cat: "biscuits-cookies-wafers", sub: "chocolate-cookies", country: "South Korea", code: "KOR", pack: "Box", mrp: 145, price: 129, col: ["korean-snack-collection", "chocolate-lovers-collection", "crunchy-snacks-collection"] },
  { name: "Korean Roasted Seaweed Snacks", brand: "ni-hao-selections", cat: "traditional-regional-snacks", sub: "korean-seaweed-snacks", country: "South Korea", code: "KOR", pack: "Tray Pack", mrp: 160, price: 145, col: ["korean-snack-collection", "healthy-snack-collection", "crunchy-snacks-collection"] },
  { name: "Korean Spicy Rice Crackers", brand: "ni-hao-selections", cat: "savoury-spicy-snacks", sub: "rice-crackers", country: "South Korea", code: "KOR", pack: "Foil Pouch", mrp: 225, price: 199, col: ["korean-snack-collection", "spicy-snacks-collection", "crunchy-snacks-collection"] },
  { name: "Korean Almond Snacks", brand: "ni-hao-selections", cat: "nuts-seeds", sub: "flavoured-nuts", country: "South Korea", code: "KOR", pack: "Resealable Pouch", mrp: 349, price: 315, col: ["korean-snack-collection", "healthy-snack-collection", "rare-international-finds"], rare: true },
  { name: "Korean Shrimp Crackers", brand: "ni-hao-selections", cat: "chips-crisps", sub: "prawn-crackers", country: "South Korea", code: "KOR", pack: "Foil Pouch", mrp: 185, price: 165, col: ["korean-snack-collection", "crunchy-snacks-collection", "asian-snack-collection"], isNew: true },

  // B. Japanese Products – Japan (16)
  { name: "Pocky Chocolate Sticks", brand: "glico", cat: "biscuits-cookies-wafers", sub: "chocolate-cookies", country: "Japan", code: "JPN", pack: "Box", mrp: 145, price: 129, col: ["japanese-snack-collection", "chocolate-lovers-collection", "best-sellers", "asian-snack-collection"], best: true, feat: true },
  { name: "Pocky Strawberry Sticks", brand: "glico", cat: "biscuits-cookies-wafers", sub: "international-cookies", country: "Japan", code: "JPN", pack: "Box", mrp: 145, price: 129, col: ["japanese-snack-collection", "trending-international-snacks", "asian-snack-collection"], trend: true },
  { name: "Japanese Matcha KitKat", brand: "nestle", cat: "chocolates-cocoa-treats", sub: "chocolate-wafers", country: "Japan", code: "JPN", pack: "Multi-Pack Pouch", mrp: 499, price: 449, col: ["japanese-snack-collection", "chocolate-lovers-collection", "premium-imported-snacks", "rare-international-finds"], rare: true, feat: true },
  { name: "Japanese Chocolate KitKat", brand: "nestle", cat: "chocolates-cocoa-treats", sub: "chocolate-wafers", country: "Japan", code: "JPN", pack: "Multi-Pack Pouch", mrp: 449, price: 399, col: ["japanese-snack-collection", "chocolate-lovers-collection", "premium-imported-snacks"] },
  { name: "Japanese Mochi (Shelf-Stable Packaged)", brand: "ni-hao-selections", cat: "candies-sweets", sub: "international-sweets", country: "Japan", code: "JPN", pack: "Sealed Tray Box", mrp: 399, price: 359, col: ["japanese-snack-collection", "rare-international-finds", "asian-snack-collection"], rare: true },
  { name: "Japanese Senbei Rice Crackers", brand: "ni-hao-selections", cat: "traditional-regional-snacks", sub: "japanese-senbei", country: "Japan", code: "JPN", pack: "Foil Pouch", mrp: 249, price: 225, col: ["japanese-snack-collection", "crunchy-snacks-collection", "asian-snack-collection"] },
  { name: "Japanese Wasabi Peas", brand: "ni-hao-selections", cat: "savoury-spicy-snacks", sub: "wasabi-peas", country: "Japan", code: "JPN", pack: "Canister / Pouch", mrp: 199, price: 179, col: ["japanese-snack-collection", "spicy-snacks-collection", "crunchy-snacks-collection"] },
  { name: "Japanese Udon Noodles (Dry Packaged)", brand: "ni-hao-selections", cat: "instant-noodles-packaged-ramen", sub: "dry-udon-noodles", country: "Japan", code: "JPN", pack: "Sealed Dry Pack", mrp: 299, price: 269, col: ["japanese-snack-collection", "asian-snack-collection"], isNew: true },
  { name: "Japanese Soba Noodles (Dry Packaged)", brand: "ni-hao-selections", cat: "instant-noodles-packaged-ramen", sub: "dry-soba-noodles", country: "Japan", code: "JPN", pack: "Sealed Dry Pack", mrp: 299, price: 269, col: ["japanese-snack-collection", "asian-snack-collection"], isNew: true },
  { name: "Japanese Rice Crackers", brand: "ni-hao-selections", cat: "traditional-regional-snacks", sub: "japanese-rice-crackers", country: "Japan", code: "JPN", pack: "Foil Pouch", mrp: 249, price: 219, col: ["japanese-snack-collection", "crunchy-snacks-collection"] },
  { name: "Japanese Seaweed Snacks", brand: "ni-hao-selections", cat: "savoury-spicy-snacks", sub: "seaweed-snacks", country: "Japan", code: "JPN", pack: "Tray Pack", mrp: 179, price: 159, col: ["japanese-snack-collection", "healthy-snack-collection"] },
  { name: "Japanese Pretz Biscuits", brand: "glico", cat: "biscuits-cookies-wafers", sub: "salted-biscuits", country: "Japan", code: "JPN", pack: "Box", mrp: 135, price: 119, col: ["japanese-snack-collection", "crunchy-snacks-collection"] },
  { name: "Japanese Curry Flavoured Crackers", brand: "ni-hao-selections", cat: "savoury-spicy-snacks", sub: "savoury-crackers", country: "Japan", code: "JPN", pack: "Foil Pouch", mrp: 275, price: 245, col: ["japanese-snack-collection", "crunchy-snacks-collection", "rare-international-finds"], rare: true },
  { name: "Japanese Matcha Cookies", brand: "ni-hao-selections", cat: "biscuits-cookies-wafers", sub: "international-cookies", country: "Japan", code: "JPN", pack: "Box", mrp: 320, price: 289, col: ["japanese-snack-collection", "premium-imported-snacks"] },
  { name: "Japanese Ramune Candy", brand: "ni-hao-selections", cat: "candies-sweets", sub: "hard-candies", country: "Japan", code: "JPN", pack: "Pocket Tin / Pouch", mrp: 165, price: 149, col: ["japanese-snack-collection", "international-candy-collection"] },
  { name: "Japanese Gummy Candies", brand: "ni-hao-selections", cat: "candies-sweets", sub: "gummy-bears", country: "Japan", code: "JPN", pack: "Resealable Pouch", mrp: 195, price: 175, col: ["japanese-snack-collection", "international-candy-collection", "trending-international-snacks"], trend: true },

  // C. American Products – USA (17)
  { name: "Reese's Peanut Butter Cups", brand: "hersheys", cat: "chocolates-cocoa-treats", sub: "filled-chocolates", country: "USA", code: "USA", pack: "Wrapper Pack", mrp: 175, price: 159, col: ["american-snack-collection", "chocolate-lovers-collection", "best-sellers"], best: true, feat: true },
  { name: "Hershey's Milk Chocolate", brand: "hersheys", cat: "chocolates-cocoa-treats", sub: "milk-chocolate", country: "USA", code: "USA", pack: "Bar Wrapper", mrp: 199, price: 179, col: ["american-snack-collection", "chocolate-lovers-collection"] },
  { name: "Hershey's Kisses", brand: "hersheys", cat: "chocolates-cocoa-treats", sub: "chocolate-bites", country: "USA", code: "USA", pack: "Sealed Pouch", mrp: 299, price: 269, col: ["american-snack-collection", "chocolate-lovers-collection"] },
  { name: "Cheetos", brand: "frito-lay", cat: "popcorn-puffed-snacks", sub: "corn-puffs", country: "USA", code: "USA", pack: "Foil Pouch", mrp: 299, price: 269, col: ["american-snack-collection", "crunchy-snacks-collection", "best-sellers"], best: true },
  { name: "Pringles", brand: "kelloggs", cat: "chips-crisps", sub: "potato-chips", country: "USA", code: "USA", pack: "Rigid Canister", mrp: 145, price: 129, col: ["american-snack-collection", "crunchy-snacks-collection", "best-sellers"], best: true },
  { name: "Takis Fuego", brand: "barcel", cat: "chips-crisps", sub: "tortilla-chips", country: "USA", code: "USA", pack: "Foil Pouch", mrp: 349, price: 315, col: ["american-snack-collection", "spicy-snacks-collection", "trending-international-snacks", "crunchy-snacks-collection"], trend: true, feat: true },
  { name: "Pop-Tarts", brand: "kelloggs", cat: "packaged-bakery-dry-snacks", sub: "long-shelf-life-snack-cakes", country: "USA", code: "USA", pack: "Foil Box", mrp: 499, price: 449, col: ["american-snack-collection", "trending-international-snacks"] },
  { name: "Oreo Cookies", brand: "mondelez", cat: "biscuits-cookies-wafers", sub: "sandwich-cookies", country: "USA", code: "USA", pack: "Flow Wrap", mrp: 95, price: 85, col: ["american-snack-collection", "best-sellers", "under-99"], best: true },
  { name: "Twizzlers", brand: "hersheys", cat: "candies-sweets", sub: "chewy-candies", country: "USA", code: "USA", pack: "Sealed Pouch", mrp: 249, price: 225, col: ["american-snack-collection", "international-candy-collection"] },
  { name: "Jolly Rancher Candies", brand: "hersheys", cat: "candies-sweets", sub: "hard-candies", country: "USA", code: "USA", pack: "Sealed Bag", mrp: 225, price: 199, col: ["american-snack-collection", "international-candy-collection"] },
  { name: "Skittles", brand: "mars", cat: "candies-sweets", sub: "fruit-candies", country: "USA", code: "USA", pack: "Foil Pouch", mrp: 140, price: 125, col: ["american-snack-collection", "international-candy-collection"] },
  { name: "M&M's", brand: "mars", cat: "chocolates-cocoa-treats", sub: "chocolate-bites", country: "USA", code: "USA", pack: "Foil Pouch", mrp: 149, price: 135, col: ["american-snack-collection", "chocolate-lovers-collection"] },
  { name: "Ritz Crackers", brand: "mondelez", cat: "biscuits-cookies-wafers", sub: "crackers", country: "USA", code: "USA", pack: "Box", mrp: 249, price: 225, col: ["american-snack-collection", "crunchy-snacks-collection"] },
  { name: "Goldfish Crackers", brand: "pepperidge-farm", cat: "savoury-spicy-snacks", sub: "cheese-bites", country: "USA", code: "USA", pack: "Sealed Bag", mrp: 349, price: 315, col: ["american-snack-collection", "crunchy-snacks-collection"] },
  { name: "Nature Valley Granola Bars", brand: "general-mills", cat: "healthy-protein-snacks", sub: "granola-bars", country: "USA", code: "USA", pack: "Box", mrp: 299, price: 269, col: ["american-snack-collection", "healthy-snack-collection"] },
  { name: "American Pretzels", brand: "ni-hao-selections", cat: "savoury-spicy-snacks", sub: "pretzels", country: "USA", code: "USA", pack: "Sealed Bag", mrp: 249, price: 225, col: ["american-snack-collection", "crunchy-snacks-collection"], isNew: true },
  { name: "Peanut Butter Cups", brand: "ni-hao-selections", cat: "chocolates-cocoa-treats", sub: "filled-chocolates", country: "USA", code: "USA", pack: "Wrapper Pack", mrp: 185, price: 165, col: ["american-snack-collection", "chocolate-lovers-collection"], isNew: true },

  // D. British Products – United Kingdom (10)
  { name: "Cadbury Dairy Milk", brand: "cadbury", cat: "chocolates-cocoa-treats", sub: "milk-chocolate", country: "United Kingdom", code: "GBR", pack: "Bar Wrapper", mrp: 199, price: 179, col: ["european-snack-collection", "chocolate-lovers-collection", "best-sellers"], best: true },
  { name: "Cadbury Flake", brand: "cadbury", cat: "chocolates-cocoa-treats", sub: "chocolate-bars", country: "United Kingdom", code: "GBR", pack: "Bar Wrapper", mrp: 149, price: 135, col: ["european-snack-collection", "chocolate-lovers-collection"] },
  { name: "Jaffa Cakes", brand: "mcvities", cat: "packaged-bakery-dry-snacks", sub: "long-shelf-life-snack-cakes", country: "United Kingdom", code: "GBR", pack: "Box", mrp: 249, price: 225, col: ["european-snack-collection", "chocolate-lovers-collection"] },
  { name: "Walkers Crisps", brand: "walkers", cat: "chips-crisps", sub: "potato-chips", country: "United Kingdom", code: "GBR", pack: "Foil Pouch", mrp: 165, price: 149, col: ["european-snack-collection", "crunchy-snacks-collection"] },
  { name: "McVitie's Digestive Biscuits", brand: "mcvities", cat: "biscuits-cookies-wafers", sub: "digestive-biscuits", country: "United Kingdom", code: "GBR", pack: "Flow Wrap", mrp: 220, price: 199, col: ["european-snack-collection", "best-sellers"] },
  { name: "McVitie's Hobnobs", brand: "mcvities", cat: "biscuits-cookies-wafers", sub: "digestive-biscuits", country: "United Kingdom", code: "GBR", pack: "Flow Wrap", mrp: 249, price: 225, col: ["european-snack-collection", "crunchy-snacks-collection"] },
  { name: "Maltesers", brand: "mars", cat: "chocolates-cocoa-treats", sub: "chocolate-bites", country: "United Kingdom", code: "GBR", pack: "Box / Pouch", mrp: 225, price: 199, col: ["european-snack-collection", "chocolate-lovers-collection"] },
  { name: "Wine Gums", brand: "maynards-bassetts", cat: "candies-sweets", sub: "jelly-candies", country: "United Kingdom", code: "GBR", pack: "Sealed Bag", mrp: 249, price: 225, col: ["european-snack-collection", "international-candy-collection"] },
  { name: "Fox's Biscuits", brand: "foxs", cat: "biscuits-cookies-wafers", sub: "chocolate-cookies", country: "United Kingdom", code: "GBR", pack: "Tray Pack", mrp: 299, price: 269, col: ["european-snack-collection", "premium-imported-snacks"] },
  { name: "Shortbread Biscuits", brand: "ni-hao-selections", cat: "biscuits-cookies-wafers", sub: "shortbread", country: "United Kingdom", code: "GBR", pack: "Tin / Box", mrp: 399, price: 359, col: ["european-snack-collection", "premium-imported-snacks"] },

  // E. German Products – Germany (8)
  { name: "Haribo Goldbears", brand: "haribo", cat: "candies-sweets", sub: "gummy-bears", country: "Germany", code: "GER", pack: "Sealed Bag", mrp: 199, price: 179, col: ["european-snack-collection", "international-candy-collection", "best-sellers"], best: true },
  { name: "Haribo Happy Cola", brand: "haribo", cat: "candies-sweets", sub: "gummy-bears", country: "Germany", code: "GER", pack: "Sealed Bag", mrp: 199, price: 179, col: ["european-snack-collection", "international-candy-collection"] },
  { name: "Ritter Sport Chocolate", brand: "ritter-sport", cat: "chocolates-cocoa-treats", sub: "chocolate-bars", country: "Germany", code: "GER", pack: "Square Wrapper", mrp: 299, price: 269, col: ["european-snack-collection", "chocolate-lovers-collection", "premium-imported-snacks"], feat: true },
  { name: "Knoppers Wafer", brand: "storck", cat: "biscuits-cookies-wafers", sub: "biscuits-chocolate-wafers", country: "Germany", code: "GER", pack: "Multi-Pack Flow Wrap", mrp: 299, price: 269, col: ["european-snack-collection", "chocolate-lovers-collection", "crunchy-snacks-collection"] },
  { name: "Kinder Chocolate", brand: "ferrero", cat: "chocolates-cocoa-treats", sub: "milk-chocolate", country: "Germany", code: "GER", pack: "Box", mrp: 249, price: 225, col: ["european-snack-collection", "chocolate-lovers-collection"] },
  { name: "Kinder Bueno", brand: "ferrero", cat: "chocolates-cocoa-treats", sub: "chocolate-wafers", country: "Germany", code: "GER", pack: "Twin Bar Pack", mrp: 185, price: 165, col: ["european-snack-collection", "chocolate-lovers-collection", "best-sellers"], best: true },
  { name: "German Pretzels (Shelf-Stable Packaged)", brand: "ni-hao-selections", cat: "savoury-spicy-snacks", sub: "pretzels", country: "Germany", code: "GER", pack: "Sealed Bag", mrp: 249, price: 219, col: ["european-snack-collection", "crunchy-snacks-collection"], isNew: true },
  { name: "Leibniz Butter Biscuits", brand: "bahlsen", cat: "biscuits-cookies-wafers", sub: "butter-cookies", country: "Germany", code: "GER", pack: "Box", mrp: 299, price: 269, col: ["european-snack-collection", "premium-imported-snacks"] },

  // F. Thai Products – Thailand (8)
  { name: "Thai Dried Mango", brand: "ni-hao-selections", cat: "dried-fruits-fruit-snacks", sub: "dried-mango", country: "Thailand", code: "THA", pack: "Resealable Pouch", mrp: 299, price: 269, col: ["asian-snack-collection", "healthy-snack-collection", "trending-international-snacks"], trend: true },
  { name: "Thai Coconut Chips", brand: "ni-hao-selections", cat: "dried-fruits-fruit-snacks", sub: "dried-coconut", country: "Thailand", code: "THA", pack: "Foil Pouch", mrp: 199, price: 179, col: ["asian-snack-collection", "healthy-snack-collection", "crunchy-snacks-collection"] },
  { name: "Tao Kae Noi Seaweed Snacks", brand: "tao-kae-noi", cat: "savoury-spicy-snacks", sub: "seaweed-snacks", country: "Thailand", code: "THA", pack: "Foil Pouch", mrp: 149, price: 135, col: ["asian-snack-collection", "crunchy-snacks-collection", "best-sellers"], best: true },
  { name: "Thai Rice Crackers", brand: "ni-hao-selections", cat: "savoury-spicy-snacks", sub: "rice-crackers", country: "Thailand", code: "THA", pack: "Foil Pouch", mrp: 185, price: 165, col: ["asian-snack-collection", "crunchy-snacks-collection"] },
  { name: "Tom Yum Instant Noodles", brand: "ni-hao-selections", cat: "instant-noodles-packaged-ramen", sub: "thai-instant-noodles", country: "Thailand", code: "THA", pack: "Foil Pouch", mrp: 99, price: 89, col: ["asian-snack-collection", "spicy-snacks-collection", "under-99"], isNew: true },
  { name: "Thai Spicy Peanuts", brand: "ni-hao-selections", cat: "savoury-spicy-snacks", sub: "spicy-peanuts", country: "Thailand", code: "THA", pack: "Foil Pouch", mrp: 175, price: 159, col: ["asian-snack-collection", "spicy-snacks-collection", "crunchy-snacks-collection"] },
  { name: "Thai Banana Chips", brand: "ni-hao-selections", cat: "chips-crisps", sub: "banana-chips", country: "Thailand", code: "THA", pack: "Foil Pouch", mrp: 165, price: 149, col: ["asian-snack-collection", "crunchy-snacks-collection"] },
  { name: "Thai Fruit Candies", brand: "ni-hao-selections", cat: "candies-sweets", sub: "fruit-candies", country: "Thailand", code: "THA", pack: "Sealed Bag", mrp: 149, price: 135, col: ["asian-snack-collection", "international-candy-collection"] },

  // G. Mexican Products – Mexico (8)
  { name: "Takis", brand: "barcel", cat: "chips-crisps", sub: "tortilla-chips", country: "Mexico", code: "MEX", pack: "Foil Pouch", mrp: 325, price: 295, col: ["spicy-snacks-collection", "crunchy-snacks-collection", "trending-international-snacks"], trend: true },
  { name: "Mexican Tortilla Chips", brand: "ni-hao-selections", cat: "chips-crisps", sub: "tortilla-chips", country: "Mexico", code: "MEX", pack: "Foil Pouch", mrp: 249, price: 219, col: ["crunchy-snacks-collection", "spicy-snacks-collection"] },
  { name: "Chili Lime Corn Snacks", brand: "ni-hao-selections", cat: "chips-crisps", sub: "corn-chips", country: "Mexico", code: "MEX", pack: "Foil Pouch", mrp: 199, price: 179, col: ["spicy-snacks-collection", "crunchy-snacks-collection"] },
  { name: "Mexican Spicy Peanuts", brand: "ni-hao-selections", cat: "savoury-spicy-snacks", sub: "spicy-peanuts", country: "Mexico", code: "MEX", pack: "Foil Pouch", mrp: 199, price: 179, col: ["spicy-snacks-collection", "crunchy-snacks-collection"] },
  { name: "Packaged Salsa Chips", brand: "ni-hao-selections", cat: "chips-crisps", sub: "nachos", country: "Mexico", code: "MEX", pack: "Foil Pouch", mrp: 225, price: 199, col: ["crunchy-snacks-collection"], isNew: true },
  { name: "Churro Chips", brand: "ni-hao-selections", cat: "chips-crisps", sub: "flavoured-chips", country: "Mexico", code: "MEX", pack: "Foil Pouch", mrp: 249, price: 225, col: ["rare-international-finds", "crunchy-snacks-collection"], rare: true },
  { name: "Mexican Tamarind Candies", brand: "ni-hao-selections", cat: "candies-sweets", sub: "sour-candies", country: "Mexico", code: "MEX", pack: "Sealed Pouch", mrp: 175, price: 155, col: ["international-candy-collection", "spicy-snacks-collection", "rare-international-finds"], rare: true },
  { name: "Mexican Fruit Candies", brand: "ni-hao-selections", cat: "candies-sweets", sub: "fruit-candies", country: "Mexico", code: "MEX", pack: "Sealed Pouch", mrp: 165, price: 149, col: ["international-candy-collection"] },

  // H. Indian Products – India (16)
  { name: "Haldiram's Aloo Bhujia", brand: "haldirams", cat: "savoury-spicy-snacks", sub: "sev-and-bhujia", country: "India", code: "IND", pack: "Foil Pouch", mrp: 65, price: 59, col: ["crunchy-snacks-collection", "spicy-snacks-collection", "best-sellers", "under-99"], best: true },
  { name: "Haldiram's Khatta Meetha", brand: "haldirams", cat: "savoury-spicy-snacks", sub: "indian-namkeen", country: "India", code: "IND", pack: "Foil Pouch", mrp: 65, price: 59, col: ["crunchy-snacks-collection", "best-sellers", "under-99"], best: true },
  { name: "Haldiram's Moong Dal", brand: "haldirams", cat: "savoury-spicy-snacks", sub: "indian-namkeen", country: "India", code: "IND", pack: "Foil Pouch", mrp: 65, price: 59, col: ["crunchy-snacks-collection", "healthy-snack-collection", "under-99"] },
  { name: "Haldiram's Bhujia Sev", brand: "haldirams", cat: "savoury-spicy-snacks", sub: "sev-and-bhujia", country: "India", code: "IND", pack: "Foil Pouch", mrp: 65, price: 59, col: ["crunchy-snacks-collection", "spicy-snacks-collection", "under-99"] },
  { name: "Banana Chips", brand: "ni-hao-selections", cat: "chips-crisps", sub: "banana-chips", country: "India", code: "IND", pack: "Foil Pouch", mrp: 99, price: 89, col: ["crunchy-snacks-collection", "asian-snack-collection", "under-99"] },
  { name: "Murukku", brand: "ni-hao-selections", cat: "traditional-regional-snacks", sub: "indian-murukku", country: "India", code: "IND", pack: "Sealed Pouch", mrp: 95, price: 85, col: ["crunchy-snacks-collection", "under-99"] },
  { name: "Chakli", brand: "ni-hao-selections", cat: "traditional-regional-snacks", sub: "chakli", country: "India", code: "IND", pack: "Sealed Pouch", mrp: 95, price: 85, col: ["crunchy-snacks-collection", "under-99"] },
  { name: "Masala Peanuts", brand: "ni-hao-selections", cat: "savoury-spicy-snacks", sub: "spicy-peanuts", country: "India", code: "IND", pack: "Foil Pouch", mrp: 85, price: 75, col: ["spicy-snacks-collection", "crunchy-snacks-collection", "under-99"] },
  { name: "Roasted Makhana", brand: "ni-hao-selections", cat: "healthy-protein-snacks", sub: "roasted-makhana", country: "India", code: "IND", pack: "Nitrogen-Flushed Pouch", mrp: 149, price: 129, col: ["healthy-snack-collection", "crunchy-snacks-collection", "trending-international-snacks"], trend: true },
  { name: "Chikki", brand: "ni-hao-selections", cat: "traditional-regional-snacks", sub: "chikki", country: "India", code: "IND", pack: "Sealed Tray / Wrapper", mrp: 99, price: 89, col: ["healthy-snack-collection", "under-99"] },
  { name: "Mixture", brand: "ni-hao-selections", cat: "savoury-spicy-snacks", sub: "spicy-mixtures", country: "India", code: "IND", pack: "Foil Pouch", mrp: 85, price: 79, col: ["crunchy-snacks-collection", "spicy-snacks-collection", "under-99"] },
  { name: "Masala Papad", brand: "ni-hao-selections", cat: "traditional-regional-snacks", sub: "regional-indian-snacks", country: "India", code: "IND", pack: "Sealed Pack", mrp: 95, price: 85, col: ["crunchy-snacks-collection", "spicy-snacks-collection", "under-99"] },
  { name: "Spicy Corn Mixture", brand: "ni-hao-selections", cat: "savoury-spicy-snacks", sub: "spicy-mixtures", country: "India", code: "IND", pack: "Foil Pouch", mrp: 85, price: 79, col: ["spicy-snacks-collection", "crunchy-snacks-collection", "under-99"] },
  { name: "Roasted Chickpeas", brand: "ni-hao-selections", cat: "healthy-protein-snacks", sub: "healthy-roasted-chickpeas", country: "India", code: "IND", pack: "Resealable Pouch", mrp: 99, price: 89, col: ["healthy-snack-collection", "crunchy-snacks-collection", "under-99"] },
  { name: "Indian Khakhra", brand: "ni-hao-selections", cat: "traditional-regional-snacks", sub: "regional-indian-snacks", country: "India", code: "IND", pack: "Vacuum-Sealed Pack", mrp: 110, price: 95, col: ["healthy-snack-collection", "crunchy-snacks-collection", "under-99"] },
  { name: "Packaged Coconut Chips", brand: "ni-hao-selections", cat: "dried-fruits-fruit-snacks", sub: "dried-coconut", country: "India", code: "IND", pack: "Foil Pouch", mrp: 135, price: 119, col: ["healthy-snack-collection", "crunchy-snacks-collection"], isNew: true },

  // I. Turkish Products – Turkey (6)
  { name: "Turkish Delight", brand: "ni-hao-selections", cat: "traditional-regional-snacks", sub: "turkish-delight", country: "Turkey", code: "TUR", pack: "Sealed Gift Box", mrp: 449, price: 399, col: ["premium-imported-snacks", "international-candy-collection", "rare-international-finds"], rare: true, feat: true },
  { name: "Turkish Pistachio Sweets (Shelf-Stable Packaged)", brand: "ni-hao-selections", cat: "candies-sweets", sub: "international-sweets", country: "Turkey", code: "TUR", pack: "Sealed Box", mrp: 549, price: 499, col: ["premium-imported-snacks", "rare-international-finds"], rare: true },
  { name: "Turkish Sesame Crackers", brand: "ni-hao-selections", cat: "savoury-spicy-snacks", sub: "savoury-crackers", country: "Turkey", code: "TUR", pack: "Flow Wrap", mrp: 249, price: 219, col: ["crunchy-snacks-collection"] },
  { name: "Turkish Dried Apricots", brand: "ni-hao-selections", cat: "dried-fruits-fruit-snacks", sub: "dried-apricots", country: "Turkey", code: "TUR", pack: "Resealable Pouch", mrp: 399, price: 359, col: ["healthy-snack-collection", "premium-imported-snacks"] },
  { name: "Turkish Dried Figs", brand: "ni-hao-selections", cat: "dried-fruits-fruit-snacks", sub: "dried-figs", country: "Turkey", code: "TUR", pack: "Resealable Pouch", mrp: 449, price: 399, col: ["healthy-snack-collection", "premium-imported-snacks"] },
  { name: "Packaged Baklava (Shelf-Stable Packaged)", brand: "ni-hao-selections", cat: "traditional-regional-snacks", sub: "packaged-baklava", country: "Turkey", code: "TUR", pack: "Vacuum-Sealed Tin / Box", mrp: 699, price: 629, col: ["premium-imported-snacks", "rare-international-finds"], rare: true },

  // J. Belgian Products – Belgium (6)
  { name: "Lotus Biscoff Biscuits", brand: "lotus-bakeries", cat: "biscuits-cookies-wafers", sub: "international-cookies", country: "Belgium", code: "BEL", pack: "Flow Wrap", mrp: 299, price: 269, col: ["european-snack-collection", "premium-imported-snacks", "best-sellers"], best: true, feat: true },
  { name: "Lotus Biscoff Spread", brand: "lotus-bakeries", cat: "packaged-snack-ingredients-toppings", sub: "chocolate-spread", country: "Belgium", code: "BEL", pack: "Sealed Glass Jar", mrp: 499, price: 449, col: ["european-snack-collection", "premium-imported-snacks", "trending-international-snacks"], trend: true },
  { name: "Belgian Chocolate Bars", brand: "ni-hao-selections", cat: "chocolates-cocoa-treats", sub: "premium-chocolate", country: "Belgium", code: "BEL", pack: "Bar Box / Wrapper", mrp: 399, price: 359, col: ["european-snack-collection", "chocolate-lovers-collection", "premium-imported-snacks"], feat: true },
  { name: "Belgian Chocolate Wafers", brand: "ni-hao-selections", cat: "chocolates-cocoa-treats", sub: "chocolate-wafers", country: "Belgium", code: "BEL", pack: "Box", mrp: 349, price: 315, col: ["european-snack-collection", "chocolate-lovers-collection", "crunchy-snacks-collection"] },
  { name: "Belgian Butter Cookies", brand: "ni-hao-selections", cat: "biscuits-cookies-wafers", sub: "butter-cookies", country: "Belgium", code: "BEL", pack: "Tin / Box", mrp: 449, price: 399, col: ["european-snack-collection", "premium-imported-snacks"] },
  { name: "Belgian Chocolate Pralines (Shelf-Stable)", brand: "ni-hao-selections", cat: "chocolates-cocoa-treats", sub: "filled-chocolates", country: "Belgium", code: "BEL", pack: "Sealed Box", mrp: 699, price: 629, col: ["european-snack-collection", "chocolate-lovers-collection", "premium-imported-snacks", "rare-international-finds"], rare: true },
];

// Build deterministic unique SKUs (SNK-CAT-CTY-NNN) and slugs for all 113 products
const skuCounters = new Map();
const usedSlugs = new Set();

export const SEED_PRODUCTS = RAW_PRODUCTS.map((item) => {
  const catCode = resolveCategorySkuCode(item.cat, item.sub);
  const key = `${catCode}-${item.code}`;
  const seq = (skuCounters.get(key) || 0) + 1;
  skuCounters.set(key, seq);
  const sku = generateSnackSku(catCode, item.code, seq);

  let baseSlug = slugify(item.name);
  if (usedSlugs.has(baseSlug)) {
    baseSlug = `${baseSlug}-${item.code.toLowerCase()}`;
  }
  usedSlugs.add(baseSlug);

  return {
    name: item.name,
    slug: baseSlug,
    sku,
    brand_slug: item.brand,
    category_slug: item.cat,
    subcategory_slug: item.sub,
    country_code: item.code,
    country_of_origin: item.country,
    packaging_type: item.pack,
    short_description: `Commercially packaged shelf-stable ${item.name} from ${item.country}.`,
    description: `${item.name} — commercially sealed and shelf-stable packaged snack from ${item.country} (${item.pack}). Verified ingredients, allergen declaration, nutritional label, MRP, and batch expiry details are entered prior to storefront publication.`,
    ingredients: null,
    allergen_info: null,
    nutrition_info: null,
    net_weight: null,
    pack_size: item.pack,
    flavour: null,
    spice_level: item.col.includes("spicy-snacks-collection") ? "Spicy" : null,
    preparation_instructions:
      item.cat === "instant-noodles-packaged-ramen"
        ? "Packaged dry noodles — follow verified manufacturer cooking instructions on pack."
        : null,
    storage_instructions: "Store in a cool, dry place away from direct sunlight. Keep pack sealed.",
    diet_type: "not_applicable",
    manufacturing_info: null,
    expiry_info: null,
    best_before_info: null,
    shelf_life_info: null,
    import_info: item.code === "IND" ? "Domestic India packaged food product." : `Imported packaged food product (${item.country}).`,
    mrp_inr: item.mrp,
    selling_price_inr: item.price,
    status: "active",
    compliance_verified: false,
    is_shelf_stable_packaged: true,
    is_featured: Boolean(item.feat),
    is_bestseller: Boolean(item.best),
    is_new_arrival: Boolean(item.isNew),
    is_trending: Boolean(item.trend),
    is_rare_find: Boolean(item.rare),
    is_mystery_box: false,
    collection_slugs: item.col,
  };
});
