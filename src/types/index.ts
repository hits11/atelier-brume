export interface ProductSizeDTO {
  name: string;
  volume: string;
  priceDelta: number;
}

export interface ProductOptionDTO {
  name: string;
  priceDelta: number;
}

export interface ProductDTO {
  _id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  image: string;
  gallery?: string[];
  price: number;
  category: string;
  categoryName: string;
  categorySlug: string;
  sizes: ProductSizeDTO[];
  temperatureOptions: ("Hot" | "Iced")[];
  milkChoices: ProductOptionDTO[];
  extraEspressoShotPrice: number;
  maxExtraShots: number;
  additionalToppings: ProductOptionDTO[];
  ingredients: string[];
  allergens: string[];
  tastingNotes: string[];
  origin?: string;
  roastLevel?: string;
  caffeineLevel?: string;
  calories?: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isSignature: boolean;
}

export interface CategoryDTO {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  sortOrder: number;
}

export interface LocationDTO {
  _id: string;
  name: string;
  slug: string;
  city: string;
  postcode: string;
  address: string;
  country: string;
  phone: string;
  email: string;
  image: string;
  description: string;
  openingHours: {
    weekdays: string;
    saturday: string;
    sunday: string;
  };
  services: string[];
  seatingCapacity: number;
  directionsUrl: string;
  isDemo: boolean;
  isFeatured: boolean;
}

export interface BlogPostDTO {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  authorName: string;
  authorRole: string;
  category: string;
  readTimeMinutes: number;
  publishedAt: string;
  isFeatured: boolean;
}

export interface ReviewDTO {
  _id: string;
  authorName: string;
  authorLocation?: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  name: string;
  slug: string;
  image: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  size: string;
  temperature: "Hot" | "Iced";
  milk: string;
  extraShots: number;
  toppings: string[];
  notes?: string;
  availableSizes?: ProductSizeDTO[];
  availableMilks?: ProductOptionDTO[];
  availableTemperatures?: ("Hot" | "Iced")[];
  extraEspressoShotPrice?: number;
}
