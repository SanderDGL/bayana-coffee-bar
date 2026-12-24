/** Shared brand facts and starter content for Bayana Café Bar. */
export const SITE_NAME = 'Bayana Café Bar'
export const SITE_TITLE = { default: SITE_NAME, template: `%s · ${SITE_NAME}` }

export const BAYANA = {
  place: 'Ghent, Belgium',
  email: 'hello@bayanacafebar.example',
  founder: 'Luuk Peeters',
  founded: 2018,
  pricingRule: 'All workshop materials and coffee tastings are included. Workshops take place in small groups so there is plenty of room for questions and practice.',
  topics: [
    { name: 'Manual brewing', slug: 'manual-brewing', description: 'Hand-brewing techniques and equipment.' },
    { name: 'Pour-over coffee', slug: 'pour-over-coffee', description: 'V60 and other drip coffee methods.' },
    { name: 'Coffee origins', slug: 'coffee-origins', description: 'Coffee-growing regions, varieties and processing.' },
    { name: 'Tasting', slug: 'tasting', description: 'Aroma, acidity, sweetness, body and aftertaste.' },
  ],
  workshops: [
    {
      title: 'Manual Brewing', slug: 'manual-brewing', level: 'beginner', price: 35,
      summary: 'Discover four manual brewing methods and learn how small changes shape the flavour in your cup.',
      duration: '2 hours', location: 'Bayana Café Bar, Ghent', recommendedFor: 'Curious coffee drinkers who want to understand the basics and try different brewing methods.',
      learningOutcomes: ['Compare four manual brewing methods.', 'Understand the influence of grind size, water temperature and brewing time.', 'Choose a brewing method to practise at home.'],
      paragraphs: ['Get a hands-on introduction to four manual brewing methods. We compare the equipment, preparation and results of each method.', 'You will learn how grind size, water temperature and brewing time influence flavour, and leave with a method you can practise at home.'],
      topics: ['manual-brewing', 'tasting'],
    },
    {
      title: 'World of Drip Coffee', slug: 'world-of-drip-coffee', level: 'beginner', price: 40,
      summary: 'Explore V60 and other pour-over methods, from grind size to pouring technique.',
      duration: '2 hours', location: 'Bayana Café Bar, Ghent', recommendedFor: 'Anyone interested in making cleaner, more consistent filter coffee at home.',
      learningOutcomes: ['Prepare a V60 and compare it with other pour-over methods.', 'Practise pouring technique and blooming.', 'Adjust a recipe by tasting the result.'],
      paragraphs: ['Take a closer look at V60 and other pour-over methods. The instructor demonstrates the equipment and guides you through the brewing process.', 'You will practise pouring, adjusting grind size and tasting the difference between recipes.'],
      topics: ['pour-over-coffee', 'manual-brewing'],
    },
    {
      title: 'Coffee Cupping', slug: 'coffee-cupping', level: 'intermediate', price: 45,
      summary: 'Taste coffees from Africa, Asia and Central and South America and learn to describe their character.',
      duration: '2 hours', location: 'Bayana Café Bar, Ghent', recommendedFor: 'Coffee lovers who want to develop their tasting vocabulary and compare origins.',
      learningOutcomes: ['Follow a simple cupping routine.', 'Recognise aroma, acidity, sweetness, body and aftertaste.', 'Compare coffees from three coffee-growing regions.'],
      paragraphs: ['Taste a selection of specialty coffees from Africa, Asia and Central and South America.', 'Learn a simple cupping routine and how to recognise aroma, acidity, sweetness, body and aftertaste.'],
      topics: ['coffee-origins', 'tasting'],
    },
  ],
} as const

export const MADE_UP_DATA_NOTICE = 'This is a fictional study project. Please use made-up contact details when testing the booking form.'
export const BOOKING_CONFIRMATION = `Your workshop booking is saved. ${MADE_UP_DATA_NOTICE}`
export type BayanaWorkshop = (typeof BAYANA.workshops)[number]
