// Founder-confirmed collection and stock declaration, 6 December 2026.
// Physical stock declaration: never reset remaining inventory on a deploy.
export const signatureCollection = [
  { number: 1, name: 'Dyane No.1', cocktail: 'Pornstar Martini', sku: 'dyane-sculpture-150cl',
    slug: 'dyane-no1-pornstar-martini-150cl', amount: 18500, declaredStock: 50, colour: 'red',
    image: '/images/officielles/collections/dyane-no1-pornstar-martini-portrait-officiel.png',
    back: '/images/officielles/collections/dyane-no1-pornstar-martini-sculpture-porcelaine.png' },
  { number: 2, name: 'Dyane No.2', cocktail: 'Moscow Mule', sku: 'dyane-no2-moscow-mule-150cl',
    slug: 'dyane-no2-moscow-mule-150cl', amount: 18500, declaredStock: 25, colour: 'orange',
    image: '/collection-2026/dyane-no2-moscow-mule-orange.jpg',
    back: '/collection-2026/dyane-no2-moscow-mule-orange-dos.jpg' },
  { number: 3, name: 'Dyane No.3', cocktail: 'Basil Smash', sku: 'dyane-no3-150cl',
    slug: 'dyane-no3-basil-smash-150cl', amount: 18500, declaredStock: 50, colour: 'green',
    image: '/images/officielles/collections/dyane-no2-basil-smash-portrait-officiel.png',
    back: '/images/officielles/collections/dyane-no2-basil-smash-sculpture-porcelaine.png' },
] as const
export const signatureSkus: readonly string[] = signatureCollection.map(product => product.sku)
export function signatureProduct(sku: string | undefined) { return signatureCollection.find(product => product.sku === sku) }
export const allergenDeclaration = {
  fr: 'Allergènes : aucun allergène à déclaration obligatoire au sens du règlement (UE) n° 1169/2011.',
  en: 'Allergens: no allergens subject to mandatory declaration under Regulation (EU) No 1169/2011.',
} as const
