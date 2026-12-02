import { ReuseIdea } from '../models/models';
import agarbathiImage from '../../assets/images/image_a7b7e4a3.png';
import perfumeImage from '../../assets/images/image_2604999a.png';
import compostImage from '../../assets/images/image_ea5e5dd9.png';
import naturalDyesImage from '../../assets/images/image_897656a8.png';
import incenseConesImage from '../../assets/images/image_e9d046b7.png';
import handmadeSoapsImage from '../../assets/images/image_6183da76.png';
import floralCandlesImage from '../../assets/images/image_1df3229a.png';
import potpourriImage from '../../assets/images/image_80869e7e.png';

export const REUSE_IDEAS: ReuseIdea[] = [
  {
    id: 'agarbathi',
    title: 'Agarbathi Making',
    shortDescription: 'Transforming aromatic temple petals into traditional hand-rolled natural incense sticks.',
    image: agarbathiImage,
    imageAlt: 'Dried rose and marigold petals prepared beside handmade floral agarbathi sticks drying in rows',
    icon: 'sparkles',
    duration: '3-4 days including drying',
    difficulty: 'Moderate',
    suitableFor: 'Small units',
    practicalDetails: '3-4 days including drying | Moderate | Small units',
    fullExplanation: 'Agarbathi making is one of the most practical and culturally aligned methods to reuse discarded worship flowers. Petals such as marigolds, roses, and jasmine are gently dried in shade, ground into a fine botanical flour, and hand-rolled onto natural bamboo splints with organic tree resins.',
    steps: [
      'Separate fresh petals from green stems, leaves, plastic threads, and ties.',
      'Spread petals thinly on clean elevated mesh trays and shade-dry for 48 hours to preserve natural aromatic oils.',
      'Pulverize the fully crisp flower petals into a smooth, fine botanical flour using a micro-grinder.',
      'Blend the floral powder with natural joss bark powder (binder) and warm water to form a pliable paste.',
      'Evenly roll the floral dough along natural bamboo sticks by hand or using manual rolling machines.',
      'Place rolled sticks in a shaded drying rack for 24-48 hours before packing in compostable paper.'
    ],
    benefits: [
      'Directly prevents tons of floral offerings from accumulating in sensitive river channels.',
      'Provides dignified home-based livelihood opportunities for local women artisans and cooperatives.',
      'Uses pure dried botanical flowers instead of synthetic charcoal and chemical scenting agents.'
    ]
  },
  {
    id: 'perfume',
    title: 'Perfume & Floral Attar',
    shortDescription: 'Distilling pure floral notes from sacred blossoms using traditional hydro-distillation.',
    image: perfumeImage,
    imageAlt: 'Glass dropper vials filled with golden floral essential oil surrounded by dried marigold and rose petals',
    icon: 'droplet',
    duration: '1 day to distil, weeks to age',
    difficulty: 'Advanced',
    suitableFor: 'Vendors',
    practicalDetails: '1 day to distil, weeks to age | Advanced | Vendors',
    fullExplanation: 'Ceremonial flowers like damask roses, night jasmine, and champaka retain valuable volatile essential oils. Through steam or hydro-distillation in copper stills (deg and bhapka), artisans extract essential essences and fragrant waters (hydrosols) for perfumes and cosmetics.',
    steps: [
      'Carefully inspect and clean fresh blossoms early in the morning to retain peak aromatic volatiles.',
      'Load clean petals into a copper or stainless steel alembic still with clean mineral water.',
      'Apply gentle, steady heat to evaporate essential oils together with steam.',
      'Channel the botanical vapor through cold water condenser coils into a sealed receiver vessel.',
      'Separate the floating essential floral oil (attar/extract) from fragrant floral water (hydrosol).',
      'Age the pure floral essence in amber glass containers in cool darkness for several weeks to develop a well-rounded bouquet.'
    ],
    benefits: [
      'Captures delicate natural botanical aromatics that would otherwise break down and pollute waterways.',
      'Creates premium, long-lasting natural products from raw materials that temples typically discard.',
      'Revitalizes heritage distillation techniques with modern sustainable circular sourcing.'
    ]
  },
  {
    id: 'compost',
    title: 'Organic Compost',
    shortDescription: 'Converting decomposed floral mass into nutrient-rich, dark organic humus for soil health.',
    image: compostImage,
    imageAlt: 'Gardener wearing gloves holding a basket of rich organic compost mixed with marigold petals and green leaves',
    icon: 'sprout',
    duration: '40-45 days',
    difficulty: 'Easy',
    suitableFor: 'Households and temples',
    practicalDetails: '40-45 days | Easy | Households and temples',
    fullExplanation: 'Composting is the most accessible and effective way for households and temple premises to close the nutrient loop. Flower petals act as moist nitrogen-rich green matter that decomposes quickly when balanced with dry leaves or cocopeat.',
    steps: [
      'Chop discarded flowers, tulsi sprigs, and sacred leaves into coarse fragments to increase surface area.',
      'In a perforated compost bin, lay a 3-inch base layer of dry leaves, sawdust, or shredded cardboard (browns).',
      'Add a 2-inch layer of chopped flower petals (greens), followed by a thin sprinkle of garden soil or compost accelerator.',
      'Repeat alternating layers, maintaining the moisture level of a wrung-out damp cloth.',
      'Aerate the pile by turning it every 7 to 10 days to supply oxygen to beneficial aerobic microorganisms.',
      'After 40-45 days, pass the cured dark compost through a wire sieve to harvest soft, earthy plant food.'
    ],
    benefits: [
      'Restores depleted soil biodiversity and moisture retention in urban gardens and farm plots.',
      'Completely avoids harmful methane generation caused by anaerobic decomposition under water.',
      'Can be implemented on-site at temples with modest space, eliminating municipal transport costs.'
    ]
  },
  {
    id: 'natural-dyes',
    title: 'Natural Botanical Dyes',
    shortDescription: 'Extracting earthy golden, orange, and amber hues for natural handloom textiles.',
    image: naturalDyesImage,
    imageAlt: 'Wooden drying rack draped with yarn skeins naturally dyed in warm marigold yellow, amber, and terracotta hues',
    icon: 'flower',
    duration: 'about 1 day',
    difficulty: 'Moderate',
    suitableFor: 'Small units and artisans',
    practicalDetails: 'about 1 day | Moderate | Small units and artisans',
    fullExplanation: 'Marigolds (Genda), hibiscus, and flame-of-the-forest blossoms offer rich, water-soluble pigments including lutein and flavonoids. When boiled in water and combined with simple natural mordants like alum, they dye organic cotton, linen, and silk with warm earthy shades.',
    steps: [
      'Separate yellow and orange marigold petals or red hibiscus petals from green calyxes.',
      'Simmer petals in a stainless steel extraction vessel for 60-90 minutes until the dye liquor turns deep amber.',
      'Pre-treat clean natural fabric (cotton or silk) in a gentle alum mordant bath to help color adhere.',
      'Strain the plant matter and immerse the dampened fabric into the warm botanical dye bath.',
      'Stir continuously for 45 minutes at gentle heat to ensure uniform and deep penetration into fibers.',
      'Remove textiles, rinse gently in cool clean water, and dry in ambient shade.'
    ],
    benefits: [
      'Provides a clean, biodegradable alternative to petroleum-based synthetic dyes in textile printing.',
      'Yields natural earthy tones that connect traditional handloom crafts directly with temple agriculture.',
      'Generates dye effluent that is safe for garden irrigation after basic filtration.'
    ]
  },
  {
    id: 'incense-cones',
    title: 'Incense Cones (Dhoop)',
    shortDescription: 'Crafting smokeless dhoop cones with natural tree resins and dried floral powders.',
    image: incenseConesImage,
    imageAlt: 'Handcrafted botanical dhoop incense cones with gentle smoke curling beside dried red floral petals',
    icon: 'lotus',
    duration: '2-3 days',
    difficulty: 'Moderate',
    suitableFor: 'Households and small units',
    practicalDetails: '2-3 days | Moderate | Households and small units',
    fullExplanation: 'Conical dhoop cones are simple to make without specialized equipment. Dried flower flour is blended with natural resins like sambrani, camphor, and guggul, then hand-shaped into tidy cones that burn gently for devotional rituals.',
    steps: [
      'Thoroughly sun- or shade-dry floral petals until they snap cleanly between your fingers.',
      'Mill the dried petals into a fine powder and sieve through a 60-mesh screen.',
      'Mix 70% floral powder with 20% wood/bark powder and 10% powdered natural gum resin.',
      'Add rose water or warm water in small increments and knead until a pliable, firm dough forms.',
      'Press portions into cone molds or shape into 1.5-inch pyramids by hand.',
      'Let cones dry in a ventilated indoor room for 48 to 72 hours until rock hard.'
    ],
    benefits: [
      'Requires zero bamboo core, making it an entirely botanical waste-free product.',
      'Easy to produce in neighborhood workshops or temple volunteer sessions.',
      'Infuses living spaces with subtle devotional botanicals without artificial chemical binders.'
    ]
  },
  {
    id: 'handmade-soaps',
    title: 'Handmade Botanical Soaps',
    shortDescription: 'Gentle artisanal cold-process soaps infused with soothing dried petals and oils.',
    image: handmadeSoapsImage,
    imageAlt: 'Artisanal cold-process botanical soap bars wrapped in kraft paper and twine with purple flower sprigs',
    icon: 'sparkles',
    duration: '1 day to make, 4-6 weeks to cure',
    difficulty: 'Advanced (handles lye)',
    suitableFor: 'Small units',
    practicalDetails: '1 day to make, 4-6 weeks to cure | Advanced (handles lye) | Small units',
    fullExplanation: 'Cold-process soap making uses real vegetable oils (such as coconut, olive, and castor oils) saponified with lye solution. Dried calendula, marigold, and rose petals provide gentle skin conditioning and natural aesthetic appeal.',
    steps: [
      'Infuse cold-pressed coconut or olive oil with dried marigold petals for 2 weeks or warm gently.',
      'Wearing safety goggles and gloves, carefully dissolve sodium hydroxide (lye) in cold distilled water.',
      'Once both the oil and lye solution reach matching temperatures (~100-110°F), combine them in a stainless vessel.',
      'Emulsify with an immersion stick blender until the mixture reaches a light trace.',
      'Fold in finely crushed whole dried temple petals and skin-safe essential oils.',
      'Pour into lined soap loaf molds, insulate for 24 hours, slice into bars, and cure on drying racks for 4-6 weeks.'
    ],
    benefits: [
      'Creates high-value daily personal care goods that are gentle on human skin and fully biodegradable.',
      'Provides a high-margin product for women-led self-help micro-enterprises.',
      'Rinses away naturally without polluting domestic greywater systems.'
    ]
  },
  {
    id: 'floral-candles',
    title: 'Floral Soy Candles',
    shortDescription: 'Decorative eco-friendly candles poured with plant soy wax and pressed flower petals.',
    image: floralCandlesImage,
    imageAlt: 'Botanical soy wax pillar candle embedded with pressed pink rose petals and green leaves',
    icon: 'marigold',
    duration: 'a few hours plus 1-2 days to set',
    difficulty: 'Easy',
    suitableFor: 'Households',
    practicalDetails: 'a few hours plus 1-2 days to set | Easy | Households',
    fullExplanation: 'Soy wax candles made with dried temple flowers bring both visual warmth and devotional meaning into homes. Plant wax burns cooler and cleaner than crude paraffin, and decorative whole petals pressed against jar walls offer a natural artisanal charm.',
    steps: [
      'Carefully press select rose and marigold petals between blotting paper for several days until moisture-free.',
      'Center and glue a lead-free cotton wick into a clean heat-resistant glass container or clay diya.',
      'Gently melt plant-derived soy wax flakes in a double boiler until clear.',
      'Use a drop of melted wax to adhere dried pressed petals against the inside walls of the glass container.',
      'Slowly pour the warm wax into the container, taking care not to displace the centered wick.',
      'Allow the candle to cool and solidify at room temperature for 24 hours before trimming the wick.'
    ],
    benefits: [
      'A safe, satisfying upcycling craft accessible for families, schools, and temple community workshops.',
      'Replaces petroleum paraffin candles with renewable plant-derived soy wax.',
      'Creates thoughtful, meaningful gifts for festivals and eco-conscious gatherings.'
    ]
  },
  {
    id: 'potpourri',
    title: 'Botanical Potpourri',
    shortDescription: 'Fragrant decorative dried petal bowls with natural wood spices and pure essential oils.',
    image: potpourriImage,
    imageAlt: 'Clear ribbon-tied pouch filled with aromatic dried purple, pink, and cream floral potpourri beside warm candlelight',
    icon: 'leaf',
    duration: '4-6 weeks to cure',
    difficulty: 'Easy',
    suitableFor: 'Households',
    practicalDetails: '4-6 weeks to cure | Easy | Households',
    fullExplanation: 'Potpourri is an easy, zero-energy way for households to honor their daily puja flowers. Petals of different colors are air-dried with fragrant temple spices (clove, star anise, cinnamon) and cured with plant oils to create aromatic table arrangements.',
    steps: [
      'Collect fresh worship flowers and pluck whole petals, discarding any damaged foliage.',
      'Spread petals in a single layer on parchment paper in a dry, ventilated indoor room for 7 to 10 days.',
      'In a ceramic bowl, mix the dried petals with whole spices like cinnamon bark, cloves, and dried orange peels.',
      'Add a small teaspoon of natural orris root powder to serve as a long-lasting aromatic fixative.',
      'Drop 10-15 drops of pure sandalwood or lavender essential oil over the dry botanical mix.',
      'Transfer into an airtight glass jar, store in a dark cabinet for 4-6 weeks while gently shaking weekly to mature the scent.'
    ],
    benefits: [
      'Requires zero electricity, specialized equipment, or heating elements.',
      'Provides a natural, chemical-free room freshener for living spaces.',
      'Allows every devotee to give their daily devotional flowers a monthslong second life at home.'
    ]
  }
];
