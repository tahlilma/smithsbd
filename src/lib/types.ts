export type Variant = { id: number; label: string; price: number | null; regularPrice: number | null; inStock: boolean };
export type ProductImage = { src: string; thumb: string; srcset: string; alt: string };
export type Spec = { name: string; value: string; group: string };

export type Product = {
  id: number;
  slug: string;
  name: string;
  type: "simple" | "variable";
  pricingMode: "priced" | "quote";
  price: number | null;
  regularPrice: number | null;
  variants: Variant[];
  inStock: boolean;
  categories: string[];
  primaryCategory: string | null;
  brand: string | null;
  segments: string[];
  badge: string | null;
  images: ProductImage[];
  short: string;
  description: string;
  specs: Spec[];
  flavour: Partial<Record<"aroma" | "balance" | "sweetness" | "acidity" | "body", number>> | null;
  roast: string | null;
  bodyNote: string | null;
  notes: { label: string; value: string }[];
  featured: boolean;
  status: "publish" | "draft";
  updatedAt: string;
};

export type Category = {
  slug: string;
  name: string;
  parent: string | null;
  description: string;
  image: string | null;
  heroImage: string | null;
  order: number;
  showInMenu: boolean;
};

export type Brand = { slug: string; name: string; country: string; banner: string | null; logo: string | null; official: boolean; story: string; order: number };
export type Segment = { slug: string; name: string; blurb: string };
export type Course = { slug: string; title: string; level: string; days: number; sessionHours: number; price: number; summary: string; active: boolean };
export type EventItem = { slug: string; title: string; subtitle: string; dates: string; venue: string; image: string; highlights: [string, string][] };
export type Post = { slug: string; title: string; excerpt: string; body: string; cover: string; publishedAt: string; author: string };

export type LeadType = "contact" | "product_quote" | "rental" | "service" | "training" | "cth" | "distributor";
export type LeadStatus = "new" | "contacted" | "quoted" | "won" | "lost";
export type Lead = {
  id: string;
  type: LeadType;
  status: LeadStatus;
  name: string;
  phone: string;
  email: string;
  company?: string;
  fields: Record<string, string>;
  notes: { at: string; text: string }[];
  page?: string;
  createdAt: string;
};

export type OrderStatus = "pending" | "confirmed" | "processing" | "out_for_delivery" | "delivered" | "cancelled";
export type OrderItem = { productId: number; variantId: number | null; name: string; variant: string | null; price: number; qty: number; image: string | null; slug: string };
export type Order = {
  id: string;
  number: number;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: "cod";
  customer: { name: string; phone: string; email: string; address: string; city: string; area: string; notes: string };
  customerId: string | null;
  createdAt: string;
  history: { at: string; status: OrderStatus }[];
};

export type Customer = { id: string; name: string; email: string; phone: string; passwordHash: string; createdAt: string };

export type Settings = {
  companyName: string;
  tagline: string;
  topBar: string;
  phone: string;
  phoneHref: string;
  eventsPhone: string;
  email: string;
  address: string;
  mapUrl: string;
  mapEmbed: string;
  hours: string;
  facebook: string;
  instagram: string;
  whatsappNumber: string;
  whatsappMessage: string;
  shippingFlatRate: number;
  freeShippingOver: number;
  codEnabled: boolean;
  ga4: string;
  metaPixel: string;
};

export type DB = {
  version: number;
  seededAt: string;
  settings: Settings;
  stats: { value: number; suffix: string; label: string }[];
  partners: { name: string; logo: string }[];
  heroSlides: { brand: string; image: string; href: string }[];
  brands: Brand[];
  categories: Category[];
  segments: Segment[];
  products: Product[];
  courses: Course[];
  timeSlots: string[];
  cth: { title: string; qualificationNumber: string; level: string; credits: number; glh: number; tqt: number; image: string };
  events: EventItem[];
  rentalFleet: { name: string; kind: "machine" | "grinder" }[];
  posts: Post[];
  leads: Lead[];
  orders: Order[];
  customers: Customer[];
};
