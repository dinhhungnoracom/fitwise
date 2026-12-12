import type { Garment } from "./sizing";

/**
 * A four-piece capsule, enough to show that the verdict reacts to the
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
];

export function garmentById(id: string): Garment | undefined {
  return GARMENTS.find((garment) => garment.id === id);
}
