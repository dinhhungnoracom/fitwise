import type { Garment } from "./sizing";

/**
 * A sample collection, enough to show that the verdict reacts to the
 * garment's own chart instead of a single global table.
 *
 * Size charts are garment measurements in cm, measured flat and doubled, of
 * the kind a brand publishes on a product page.
 */
export const GARMENTS: Garment[] = [
  {
    id: "denim-jacket",
    title: "Cropped denim jacket",
    brand: "Northline",
    kind: "jacket",
    fit: "relaxed",
    ease: { min: 12, max: 18 },
    price: 148,
    currency: "USD",
    image: "/garments/denim-jacket.jpg",
    colour: "Washed indigo",
    sizeChart: [
      { size: "XS", chest: 96, waist: 82, shoulder: 40, length: 52 },
      { size: "S", chest: 100, waist: 86, shoulder: 42, length: 53 },
      { size: "M", chest: 105, waist: 91, shoulder: 44, length: 54 },
      { size: "L", chest: 112, waist: 98, shoulder: 46, length: 55 },
      { size: "XL", chest: 119, waist: 105, shoulder: 48, length: 56 },
    ],
  },
  {
    id: "linen-shirt",
    title: "Linen camp shirt",
    brand: "Marlow",
    kind: "shirt",
    fit: "regular",
    ease: { min: 10, max: 16 },
    price: 89,
    currency: "USD",
    image: "/garments/linen-shirt.jpg",
    colour: "Salt white",
    sizeChart: [
      { size: "XS", chest: 94, waist: 88, length: 71 },
      { size: "S", chest: 99, waist: 93, length: 72 },
      { size: "M", chest: 104, waist: 98, length: 73 },
      { size: "L", chest: 111, waist: 105, length: 74 },
      { size: "XL", chest: 118, waist: 112, length: 75 },
    ],
  },
  {
    id: "knit-dress",
    title: "Ribbed knit midi dress",
    brand: "Aster Row",
    kind: "dress",
    fit: "slim",
    ease: { min: 0, max: 5 },
    price: 132,
    currency: "USD",
    image: "/garments/knit-dress.jpg",
    colour: "Charcoal",
    sizeChart: [
      { size: "XS", chest: 79, waist: 61, hip: 84, length: 118 },
      { size: "S", chest: 83, waist: 65, hip: 88, length: 119 },
      { size: "M", chest: 87, waist: 69, hip: 92, length: 120 },
      { size: "L", chest: 92, waist: 74, hip: 97, length: 121 },
      { size: "XL", chest: 98, waist: 80, hip: 103, length: 122 },
    ],
  },
  {
    id: "wool-overshirt",
    title: "Boxy wool overshirt",
    brand: "Fieldnote",
    kind: "overshirt",
    fit: "relaxed",
    ease: { min: 14, max: 20 },
    price: 165,
    currency: "USD",
    image: "/garments/wool-overshirt.jpg",
    colour: "Oat melton",
    sizeChart: [
      { size: "S", chest: 108, waist: 96, shoulder: 45, length: 70 },
      { size: "M", chest: 113, waist: 101, shoulder: 47, length: 71 },
      { size: "L", chest: 120, waist: 108, shoulder: 49, length: 72 },
      { size: "XL", chest: 127, waist: 115, shoulder: 51, length: 73 },
    ],
  },
  {
    id: "wrap-dress",
    title: "Wrap midi dress",
    brand: "Aster Row",
    kind: "dress",
    fit: "regular",
    ease: { min: 4, max: 10 },
    price: 139,
    currency: "USD",
    image: "/garments/wrap-dress.jpg",
    colour: "Burgundy",
    sizeChart: [
      { size: "XS", chest: 86, waist: 70, hip: 96, length: 117 },
      { size: "S", chest: 91, waist: 75, hip: 101, length: 118 },
      { size: "M", chest: 96, waist: 80, hip: 106, length: 119 },
      { size: "L", chest: 101, waist: 85, hip: 111, length: 120 },
      { size: "XL", chest: 106, waist: 90, hip: 116, length: 121 },
    ],
  },
  {
    id: "stripe-shirt",
    title: "Striped Oxford shirt",
    brand: "Marlow",
    kind: "shirt",
    fit: "regular",
    ease: { min: 8, max: 14 },
    price: 98,
    currency: "USD",
    image: "/garments/stripe-shirt.jpg",
    colour: "Sky blue stripe",
    sizeChart: [
      { size: "XS", chest: 92, waist: 86, length: 68 },
      { size: "S", chest: 97, waist: 91, length: 69 },
      { size: "M", chest: 102, waist: 96, length: 70 },
      { size: "L", chest: 107, waist: 101, length: 71 },
      { size: "XL", chest: 112, waist: 106, length: 72 },
    ],
  },
  {
    id: "olive-jacket",
    title: "Cotton bomber jacket",
    brand: "Northline",
    kind: "jacket",
    fit: "relaxed",
    ease: { min: 14, max: 20 },
    price: 159,
    currency: "USD",
    image: "/garments/olive-jacket.jpg",
    colour: "Olive green",
    sizeChart: [
      { size: "XS", chest: 100, waist: 88, shoulder: 42, length: 57 },
      { size: "S", chest: 105, waist: 93, shoulder: 44, length: 58 },
      { size: "M", chest: 110, waist: 98, shoulder: 46, length: 59 },
      { size: "L", chest: 115, waist: 103, shoulder: 48, length: 60 },
      { size: "XL", chest: 120, waist: 108, shoulder: 50, length: 61 },
    ],
  },
  {
    id: "floral-dress",
    title: "Floral sundress",
    brand: "Fieldnote",
    kind: "dress",
    fit: "regular",
    ease: { min: 5, max: 11 },
    price: 119,
    currency: "USD",
    image: "/garments/floral-dress.jpg",
    colour: "Ivory and blue",
    sizeChart: [
      { size: "XS", chest: 87, waist: 69, hip: 100, length: 101 },
      { size: "S", chest: 92, waist: 74, hip: 105, length: 102 },
      { size: "M", chest: 97, waist: 79, hip: 110, length: 103 },
      { size: "L", chest: 102, waist: 84, hip: 115, length: 104 },
      { size: "XL", chest: 107, waist: 89, hip: 120, length: 105 },
    ],
  },
  piece("satin-shirt", "Satin blouse", "Champagne", "shirt", 89, 101, 90, 63, 0),
  piece("tweed-jacket", "Tweed jacket", "Rose", "jacket", 150, 107, 96, 64, 45),
  piece("navy-dress", "Pleated midi dress", "Midnight blue", "dress", 91, 98, 81, 116, 108),
  piece("check-shirt", "Gingham shirt", "Cherry check", "shirt", 92, 104, 93, 66, 0),
  piece("biker-jacket", "Leather biker jacket", "Black", "jacket", 153, 106, 95, 67, 45),
  piece("sage-dress", "Puff sleeve dress", "Sage", "dress", 94, 97, 80, 103, 107),
  piece("silk-shirt", "Silk camp shirt", "Teal palm", "shirt", 95, 103, 92, 64, 0),
  piece("quilt-jacket", "Quilted jacket", "Ochre", "jacket", 156, 109, 98, 65, 45),
  piece("dot-dress", "Polka dot dress", "Black and white", "dress", 97, 96, 79, 114, 106),
  piece("lilac-dress", "Ruffle mini dress", "Lilac", "dress", 98, 97, 80, 88, 107),
  piece("rose-shirt", "Bow blouse", "Blush", "shirt", 99, 103, 92, 63, 0),
  piece("cream-jacket", "Linen blazer", "Sand", "jacket", 160, 109, 98, 64, 46),
  piece("mens-navy-jacket", "Navy blazer", "Midnight navy", "jacket", 161, 114, 107, 74, 48),
  piece("mens-oxford-shirt", "Oxford button-down", "Sky blue", "shirt", 102, 110, 103, 75, 0),
  piece("mens-flannel-overshirt", "Plaid flannel", "Red plaid", "overshirt", 163, 116, 109, 76, 50),
  piece("mens-suede-jacket", "Suede trucker", "Tobacco", "jacket", 164, 117, 110, 72, 48),
  piece("mens-polo-shirt", "Piqué polo", "Forest green", "shirt", 105, 109, 102, 73, 0),
  piece("mens-hawaii-shirt", "Island camp shirt", "Ocean print", "shirt", 106, 110, 103, 74, 0),
  piece("mens-denim-jacket", "Denim trucker", "Ice blue", "jacket", 167, 116, 109, 75, 48),
  piece("mens-white-shirt", "Poplin dress shirt", "White", "shirt", 108, 112, 105, 76, 0),
  piece("mens-varsity-jacket", "Varsity jacket", "Burgundy", "jacket", 169, 114, 107, 72, 50),
  piece("mens-twill-overshirt", "Utility overshirt", "Khaki", "overshirt", 170, 115, 108, 73, 48),
  piece("mens-bomber-jacket", "Flight bomber", "Black", "jacket", 171, 116, 109, 74, 49),
  piece("mens-stripe-shirt", "Breton tee", "Navy stripe", "shirt", 112, 112, 105, 75, 0),
  piece("mens-henley-shirt", "Waffle Henley", "Rust", "shirt", 113, 109, 102, 76, 0),
  piece("mens-field-jacket", "Field jacket", "Olive", "jacket", 174, 115, 108, 72, 49),
  piece("mens-linen-shirt", "Linen shirt", "Sand", "shirt", 115, 111, 104, 73, 0),
  piece("mens-knit-shirt", "Knit polo", "Ivory", "shirt", 116, 112, 105, 74, 0),
  piece("mens-rain-jacket", "Hooded rain shell", "Yellow", "jacket", 177, 114, 107, 75, 49),
  piece("mens-cord-overshirt", "Corduroy overshirt", "Pine", "overshirt", 178, 115, 108, 76, 50),
  piece("mens-check-shirt", "Check shirt", "Blue check", "shirt", 119, 111, 104, 72, 0),
  piece("mens-puffer-jacket", "Down jacket", "Cobalt", "jacket", 180, 117, 110, 73, 49),
];

export function garmentById(id: string): Garment | undefined {
  return GARMENTS.find((garment) => garment.id === id);
}

export function selectedGarment(value: string | string[] | undefined): Garment {
  const selected = typeof value === "string" ? garmentById(value) : undefined;
  return selected ?? garmentById("linen-shirt") ?? GARMENTS[0];
}

export function savedTryOn(garment: Garment): string {
  const slug = garment.id === "linen-shirt" ? "linen" : garment.id;
  return `/demo/tryon-v2-${slug}.jpg`;
}

export function collection(garment: Garment) {
  return garment.id.startsWith("mens-") ? "Men" : "Women";
}

export function modelPhoto(garment: Garment) {
  return collection(garment) === "Men" ? "/demo/model-male.jpg" : "/demo/model-v2.png";
}

// Illustrative size M measurements, graded across five sizes.
function piece(id: string, title: string, colour: string, kind: Garment["kind"],
  price: number, chest: number, waist: number, length: number, hipOrShoulder: number): Garment {
  const outer = kind === "jacket" || kind === "overshirt";
  const min = outer ? 12 : kind === "dress" ? 4 : 8;
  return {
    id, title, colour, kind, price, currency: "USD", image: `/garments/${id}.jpg`,
    brand: { jacket: "Northline", shirt: "Marlow", dress: "Aster Row", overshirt: "Fieldnote" }[kind],
    fit: outer ? "relaxed" : "regular",
    ease: { min, max: min + 6 },
    sizeChart: ["XS", "S", "M", "L", "XL"].map((size, i) => {
      const step = i - 2;
      return {
        size, chest: chest + 5 * step, waist: waist + 5 * step, length: length + step,
        ...(kind === "dress" ? { hip: hipOrShoulder + 5 * step } : {}),
        ...(outer ? { shoulder: hipOrShoulder + 2 * step } : {}),
      };
    }),
  };
}
