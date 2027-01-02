/**
 * The flowers Static Bloom explains. Months are for India: 1 is January. `where` says whether they mean the plains or the hills.
 * `pets`: 0 no known harm, 1 can upset a stomach or skin, 2 poisonous, 3 deadly to cats.
 * `vase` is how many days a cut stem usually lasts, and `price` is set only for stems the studio sells.
 */
export type Flower = {
  id: string; name: string; latin: string; family: string; local: string;
  colours: string[]; months: number[]; where: "plains" | "hills" | "indoors"; scent: 0 | 1 | 2 | 3; pets: 0 | 1 | 2 | 3;
  vase: number; price?: number; sun: string; water: string; height: string;
  line: string; about: [string, string]; look: string; used: string; grow: string; cut: string;
};

const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const flowers: Flower[] = [
  {
    id: "rose", name: "Rose", latin: "Rosa", family: "Rosaceae", local: "Gulab",
    colours: ["red", "pink", "white", "yellow", "orange"], months: [11, 12, 1, 2, 3], where: "plains", scent: 3, pets: 0, vase: 7, price: 60, sun: "Six hours", water: "Deeply, twice a week", height: "1 to 2 m",
    line: "A wild rose has five petals. Every extra one was bred in by people.",
    about: ["Most garden roses carry between 20 and 60 petals because growers kept the plants whose stamens had turned into petals. That is why a very full rose makes little pollen.", "The sharp points are prickles, not thorns. They grow from the skin of the stem and snap off cleanly, which a true thorn will not."],
    look: "Petals overlap in a spiral, with the oldest on the outside.", used: "Weddings, garlands, rose water and gulkand.", grow: "Prune hard in October. New flowers come only on new shoots.", cut: "Cut when the outer petals have just begun to loosen. A tight bud may never open.",
  },
  {
    id: "marigold", name: "Marigold", latin: "Tagetes erecta", family: "Asteraceae", local: "Genda",
    colours: ["orange", "yellow"], months: [9, 10, 11, 12, 1, 2, 3], where: "plains", scent: 2, pets: 1, vase: 8, price: 15, sun: "Full sun", water: "When the top soil dries", height: "30 to 90 cm",
    line: "India's festival flower came from Mexico.",
    about: ["One marigold head is a crowd of small flowers packed together. Each ruffled strip you pull away is a complete flower of its own.", "Portuguese ships brought it to India in the sixteenth century. It grew so easily, and lasted so well on a string, that it became the flower of Dussehra and Diwali."],
    look: "A dense globe on a hollow green cup, with a sharp, green smell from the leaves.", used: "Garlands, doorways, temple offerings and natural dye.", grow: "Sow in July for Diwali. Pinch the first bud out and the plant will branch.", cut: "Strip every leaf below the water. Marigold leaves rot faster than any other.",
  },
  {
    id: "jasmine", name: "Jasmine", latin: "Jasminum sambac", family: "Oleaceae", local: "Mogra, mallige",
    colours: ["white"], months: [3, 4, 5, 6, 7], where: "plains", scent: 3, pets: 0, vase: 1, price: 40, sun: "Five hours", water: "Daily in summer", height: "1 to 3 m",
    line: "It opens after dark, so the buds are picked before sunrise.",
    about: ["Jasmine is pollinated by moths, so it opens and releases its scent at night. Growers pick closed buds at dawn, and they open that evening in your hands.", "Mysuru mallige, a local jasmine, is protected by name in the same way as Champagne."],
    look: "Small, waxy and white, often double, in clusters of three.", used: "Hair strings, garlands, tea and perfume.", grow: "Cut it back after each flush. It flowers on fresh growth.", cut: "Keep strings in a damp cloth in a cool room. In water the flowers brown sooner.",
  },
  {
    id: "lotus", name: "Lotus", latin: "Nelumbo nucifera", family: "Nelumbonaceae", local: "Kamal",
    colours: ["pink", "white"], months: [5, 6, 7, 8, 9], where: "plains", scent: 1, pets: 0, vase: 3, price: 90, sun: "Full sun", water: "Lives in it", height: "1 m above water",
    line: "It warms its own flower.",
    about: ["A lotus can hold its flower at 30 to 36 degrees on a cool night. The warmth spreads its scent and keeps visiting beetles comfortable until morning.", "Water rolls off the leaf because the surface is covered in microscopic waxy bumps. Paint makers have copied it."],
    look: "Broad petals around a flat, golden seed head like a shower rose.", used: "Worship, and the seeds, stem and root are eaten.", grow: "Plant the rhizome in heavy clay, under 15 cm of still water.", cut: "Petals fold back by hand. Florists do it to stop the bud closing.",
  },
  {
    id: "hibiscus", name: "Hibiscus", latin: "Hibiscus rosa-sinensis", family: "Malvaceae", local: "Gudhal, jaswand",
    colours: ["red", "pink", "yellow", "orange", "white"], months: all, where: "plains", scent: 0, pets: 1, vase: 1, sun: "Six hours", water: "Every day in heat", height: "2 to 4 m",
    line: "Each flower lasts a single day.",
    about: ["Hibiscus makes its parts easy to see. One long column holds dozens of yellow pollen sacs, and five round red pads at the very tip receive pollen.", "Most flowers open in the morning and fold by night. A healthy bush does not mind, because it has tomorrow's buds ready."],
    look: "Five wide petals like crushed silk, with one long column in the middle.", used: "Offered to Ganesha and Kali, and used in hair oil and tea.", grow: "Feed every fortnight. Yellow leaves usually mean hunger.", cut: "It needs no water at all. A picked flower stays open all day on a plate.",
  },
  {
    id: "sunflower", name: "Sunflower", latin: "Helianthus annuus", family: "Asteraceae", local: "Surajmukhi",
    colours: ["yellow", "orange"], months: [2, 3, 4, 5], where: "plains", scent: 0, pets: 0, vase: 7, price: 80, sun: "Full sun", water: "Deeply, once a week", height: "1 to 3 m",
    line: "Up to two thousand flowers on one stem.",
    about: ["The dark centre is made of hundreds of tiny flowers that open from the outside in, a ring at a time. The yellow rays around it are only there to be seen.", "Young plants turn to follow the sun. Once the head opens it stops, and faces east, where the morning sun warms it and brings more bees."],
    look: "Seeds sit in crossing spirals, usually 34 one way and 55 the other.", used: "Oil, seed and cut flowers.", grow: "Sow where it will stay. It hates having its root moved.", cut: "It drinks heavily. Check the water every day.",
  },
  {
    id: "tulip", name: "Tulip", latin: "Tulipa", family: "Liliaceae", local: "Lala",
    colours: ["red", "yellow", "pink", "white", "purple", "orange"], months: [3, 4], where: "hills", scent: 1, pets: 2, vase: 6, price: 120, sun: "Six hours", water: "Little", height: "30 to 60 cm",
    line: "It keeps growing after you cut it.",
    about: ["A cut tulip can stretch by several centimetres in the vase and lean towards the window. It is growing, not wilting.", "Tulips come from the mountains of Central Asia, not the Netherlands. India's great display is in Srinagar, for a few weeks in spring."],
    look: "Six matching petals. Three are really sepals that took on the same colour.", used: "Cut flowers and spring gardens.", grow: "The bulb needs about twelve cold weeks before it will flower. In the plains, chill it in a fridge.", cut: "Use shallow, cold water. Keep daffodils out of the same vase.",
  },
  {
    id: "orchid", name: "Moth orchid", latin: "Phalaenopsis", family: "Orchidaceae", local: "Orchid",
    colours: ["pink", "white", "purple", "yellow"], months: [1, 2, 3, 4], where: "indoors", scent: 0, pets: 0, vase: 14, price: 150, sun: "Bright shade", water: "Once a week", height: "40 to 80 cm",
    line: "In the wild it grows on trees, not in soil.",
    about: ["One petal of every orchid is shaped into a lip, which works as a landing pad. Its pollen comes in two solid packets that stick to the visiting insect.", "The thick silver roots take water from the air. In a pot of ordinary soil they suffocate."],
    look: "Two broad petals like wings, three sepals behind, and a small, patterned lip.", used: "A houseplant that can stay in flower for three months.", grow: "Use bark, not soil. Water when the roots turn from green to silver.", cut: "Single flowers last for days in a small glass.",
  },
  {
    id: "lily", name: "Lily", latin: "Lilium", family: "Liliaceae", local: "Lily",
    colours: ["pink", "white", "orange", "yellow"], months: [4, 5, 6], where: "hills", scent: 3, pets: 3, vase: 10, price: 140, sun: "Half a day", water: "Keep just damp", height: "60 to 120 cm",
    line: "Beautiful, strongly scented, and deadly to cats.",
    about: ["Every part of a true lily can destroy a cat's kidneys, including the pollen and the water in the vase. If you live with a cat, choose another flower.", "The heavy brown pollen is oily and stains cloth. Lift it off with sticky tape, and never rub it."],
    look: "Six swept back petals, six hanging pollen sacs and one long style.", used: "Weddings and large arrangements.", grow: "Plant the bulb three times as deep as it is tall, with its feet in shade.", cut: "Pinch out the pollen sacs as each flower opens. It will last longer and stain nothing.",
  },
  {
    id: "chrysanthemum", name: "Chrysanthemum", latin: "Chrysanthemum morifolium", family: "Asteraceae", local: "Guldaudi, sevanti",
    colours: ["yellow", "white", "pink", "purple", "orange"], months: [10, 11, 12, 1], where: "plains", scent: 1, pets: 2, vase: 14, price: 40, sun: "Five hours", water: "Every other day", height: "30 to 90 cm",
    line: "It counts the hours of darkness.",
    about: ["A chrysanthemum flowers only when nights grow longer than about ten hours. Growers cover the plants with black cloth to make them bloom for any date they like.", "China has grown it for well over two thousand years, and Japan put it on the emperor's seal."],
    look: "Many narrow florets, which may curl in, fan out or roll into tubes.", used: "Garlands, winter shows and tea.", grow: "Pinch the tips until August, then leave them alone.", cut: "Snap the stem instead of cutting it. The ragged end drinks better.",
  },
  {
    id: "carnation", name: "Carnation", latin: "Dianthus caryophyllus", family: "Caryophyllaceae", local: "Carnation",
    colours: ["red", "pink", "white", "yellow", "purple"], months: [11, 12, 1, 2, 3, 4], where: "plains", scent: 2, pets: 1, vase: 18, price: 45, sun: "Five hours", water: "Twice a week", height: "40 to 70 cm",
    line: "The longest lasting flower you can buy cheaply.",
    about: ["A carnation can look fresh for nearly three weeks. What ends it is ethylene, the gas that ripening fruit gives off, so keep the vase away from the fruit bowl.", "Its smell is close to cloves, because both contain eugenol."],
    look: "Petals with pinked edges, as if cut with zigzag scissors.", used: "Buttonholes, bunches and wreaths.", grow: "It likes sharp drainage and cool nights.", cut: "Cut between the swollen joints on the stem. A joint cannot drink.",
  },
  {
    id: "dahlia", name: "Dahlia", latin: "Dahlia", family: "Asteraceae", local: "Dahlia",
    colours: ["red", "pink", "orange", "yellow", "purple", "white"], months: [12, 1, 2, 3], where: "plains", scent: 0, pets: 1, vase: 5, price: 90, sun: "Six hours", water: "Deeply, three times a week", height: "40 to 150 cm",
    line: "It carries eight sets of chromosomes, which is why no two kinds look alike.",
    about: ["Most plants carry two sets of chromosomes. Dahlias carry eight, and growers have used that to raise many thousands of kinds, from buttons to heads as wide as a dinner plate.", "It is the national flower of Mexico, where the tubers were eaten long before the flowers were admired."],
    look: "Rolled florets set in near perfect spirals.", used: "Winter gardens, shows and cut flowers.", grow: "Push a stake in before you plant the tuber, so that you don't spear it later.", cut: "Cut when fully open. Buds will not open in water.",
  },
  {
    id: "gerbera", name: "Gerbera", latin: "Gerbera jamesonii", family: "Asteraceae", local: "Gerbera",
    colours: ["orange", "pink", "red", "yellow", "white"], months: all, where: "indoors", scent: 0, pets: 0, vase: 8, price: 35, sun: "Morning sun", water: "At the base", height: "30 to 50 cm",
    line: "The stem is hollow, and that decides how you treat it.",
    about: ["A gerbera has a soft, hairy, leafless stem. In deep water it rots and the head drops, so it lasts longest in just a few centimetres.", "It grows wild in South Africa. Around Pune and Bengaluru it is raised under cover and cut all year."],
    look: "One or two rows of flat rays around a button centre.", used: "Cheerful bunches and hospital visits.", grow: "Keep the crown above the soil, or it will rot.", cut: "Use 5 cm of water and no more.",
  },
  {
    id: "anthurium", name: "Anthurium", latin: "Anthurium andraeanum", family: "Araceae", local: "Flamingo flower",
    colours: ["red", "pink", "white"], months: all, where: "indoors", scent: 0, pets: 2, vase: 21, price: 110, sun: "Bright shade", water: "Weekly, and mist", height: "40 to 60 cm",
    line: "The red part is a leaf.",
    about: ["The shiny heart is a spathe, a leaf that has changed colour. The real flowers are the tiny bumps along the spike in the middle, often more than a hundred of them.", "Its sap is full of needle shaped crystals that sting the mouth. That is how it keeps animals away."],
    look: "One polished heart with a single upright spike.", used: "Modern arrangements and bright bathrooms.", grow: "Use loose, chunky soil and wipe the leaves.", cut: "It can last three weeks. Keep it above 15 degrees and never in the fridge.",
  },
  {
    id: "strelitzia", name: "Bird of paradise", latin: "Strelitzia reginae", family: "Strelitziaceae", local: "Crane flower",
    colours: ["orange"], months: [9, 10, 11, 12, 1, 2, 3, 4, 5], where: "plains", scent: 0, pets: 1, vase: 12, price: 130, sun: "Six hours", water: "Weekly", height: "1 to 1.5 m",
    line: "A bird opens it with its feet.",
    about: ["The blue arrow is two petals joined together. When a sunbird lands on it, its weight opens the groove and dusts pollen onto its feet.", "Each green beak holds four or five flowers. They rise one after another over several weeks."],
    look: "Orange sepals and a blue arrow, rising from a green beak.", used: "Tall arrangements and hotel lobbies.", grow: "Be patient. A seedling may take five years to flower.", cut: "Soak the beak, then ease the next flower out with your thumb.",
  },
  {
    id: "tuberose", name: "Tuberose", latin: "Agave amica", family: "Asparagaceae", local: "Rajnigandha",
    colours: ["white"], months: [6, 7, 8, 9, 10, 11], where: "plains", scent: 3, pets: 1, vase: 10, price: 25, sun: "Six hours", water: "Every three days", height: "60 to 100 cm",
    line: "Its Hindi name means fragrant at night.",
    about: ["Tuberose goes on making scent long after it is cut, which most flowers cannot do. Perfumers used to lay the petals on cold fat for days to collect it.", "It is not a rose. The name only means that it grows from a tuber, and its nearest relatives are the agaves."],
    look: "Waxy white trumpets in pairs up a tall spike.", used: "Wedding garlands, vases and perfume.", grow: "Plant the bulbs in March and keep them dry in winter.", cut: "Nip off the top few buds. The rest will open all the way up.",
  },
  {
    id: "bougainvillea", name: "Bougainvillea", latin: "Bougainvillea glabra", family: "Nyctaginaceae", local: "Kagaz ke phool",
    colours: ["pink", "purple", "orange", "white", "red"], months: [11, 12, 1, 2, 3, 4, 5], where: "plains", scent: 0, pets: 1, vase: 2, sun: "Full sun", water: "Hardly any", height: "3 to 10 m",
    line: "The colour is paper. The flower is the tiny white star inside.",
    about: ["Each bright set of three is made of bracts, which are changed leaves. Look in the middle for three slim white tubes. Those are the flowers.", "Too much water gives you leaves. A thirsty plant covers itself in colour."],
    look: "Three papery bracts, each holding one small flower.", used: "Walls, arches and road dividers.", grow: "Keep the roots tight in a small pot, and let it dry between waterings.", cut: "It drops quickly in a vase. Float the bracts in a bowl.",
  },
  {
    id: "plumeria", name: "Frangipani", latin: "Plumeria rubra", family: "Apocynaceae", local: "Champa",
    colours: ["white", "yellow", "pink", "red"], months: [3, 4, 5, 6, 7, 8, 9, 10], where: "plains", scent: 3, pets: 1, vase: 2, sun: "Full sun", water: "Weekly, none in winter", height: "3 to 7 m",
    line: "It promises nectar and has none.",
    about: ["Frangipani is strongest at night, when its scent draws in hawk moths. They probe flower after flower for nectar that isn't there, and carry the pollen as they go.", "The branches hold a milky sap that irritates skin. Rinse it off and keep it from your eyes."],
    look: "Five petals that overlap like a pinwheel.", used: "Temple courtyards, garlands and hair.", grow: "Cut a branch, let it dry for a week, then push it into sand.", cut: "Float the flowers in a bowl of water.",
  },
  {
    id: "peony", name: "Peony", latin: "Paeonia lactiflora", family: "Paeoniaceae", local: "Peony",
    colours: ["pink", "white", "red"], months: [4, 5], where: "hills", scent: 2, pets: 2, vase: 6, price: 320, sun: "Six hours", water: "Weekly", height: "60 to 100 cm",
    line: "One plant can outlive the person who planted it.",
    about: ["Peonies can flower in the same spot for fifty years or more. They need a cold winter, so in India they are mostly flown in or grown in the hills.", "Ants climb over the buds for the sugar on them. They do no harm, and the bud opens perfectly well without them."],
    look: "A hard round bud that opens into a bowl of ruffled petals.", used: "Spring weddings.", grow: "Plant shallow, with the buds under 5 cm of soil at most.", cut: "Buy it when the bud feels like a marshmallow.",
  },
  {
    id: "hydrangea", name: "Hydrangea", latin: "Hydrangea macrophylla", family: "Hydrangeaceae", local: "Hydrangea",
    colours: ["blue", "pink", "purple", "white"], months: [5, 6, 7, 8], where: "hills", scent: 0, pets: 2, vase: 7, price: 220, sun: "Morning only", water: "Often", height: "1 to 2 m",
    line: "The soil decides whether it is blue or pink.",
    about: ["In acid soil the plant takes up aluminium, and its pigment turns blue. In alkaline soil the same plant turns pink. White ones stay white.", "The big showy flowers are mostly sepals and make no seed. The fertile flowers are the small beads between them."],
    look: "A dome of four-petalled flowers, each about the size of a coin.", used: "Shady gardens and large vases.", grow: "Prune just after it flowers. Next year's buds form early.", cut: "If it flops, sink the whole head in cool water for an hour.",
  },
  {
    id: "lavender", name: "Lavender", latin: "Lavandula angustifolia", family: "Lamiaceae", local: "Lavender",
    colours: ["purple", "blue"], months: [6, 7], where: "hills", scent: 3, pets: 1, vase: 8, price: 30, sun: "Full sun", water: "Very little", height: "30 to 60 cm",
    line: "The scent is in the cup, not in the petals.",
    about: ["Tiny oil glands sit between the ribs of each green cup. Rub one and they burst. That is why dried lavender still smells years later.", "Farmers around Bhaderwah in Jammu have replaced much of their maize with lavender, and distil the oil there."],
    look: "Rings of small two-lipped flowers on a square stem.", used: "Oil, soap and dried bunches.", grow: "Give it poor, gritty soil. Kindness kills it.", cut: "For drying, cut when only a third of the flowers are open and hang it upside down.",
  },
  {
    id: "iris", name: "Iris", latin: "Iris germanica", family: "Iridaceae", local: "Iris",
    colours: ["purple", "blue", "yellow", "white"], months: [3, 4, 5], where: "hills", scent: 2, pets: 2, vase: 4, price: 100, sun: "Six hours", water: "Little", height: "60 to 90 cm",
    line: "Three petals stand up, three fall, and a striped path leads the bee in.",
    about: ["The drooping petals carry a furry beard and dark lines. They guide a bee under the style, which brushes the pollen from its back.", "In Kashmir irises are planted on graves. Orris, used to fix perfume, is the root, dried for several years."],
    look: "Three upright standards and three hanging falls.", used: "Borders and perfume.", grow: "Leave the top of the root bare, so that the sun can bake it.", cut: "Buy it in bud with the colour just showing. Each flower lasts two or three days.",
  },
  {
    id: "poppy", name: "Poppy", latin: "Papaver rhoeas", family: "Papaveraceae", local: "Lal posta",
    colours: ["red", "pink", "white", "orange"], months: [2, 3, 4], where: "plains", scent: 0, pets: 2, vase: 3, sun: "Full sun", water: "Little", height: "30 to 70 cm",
    line: "Its seed can wait in the ground for decades.",
    about: ["Poppy seed sleeps until the soil is disturbed and light reaches it. That is why poppies covered the broken fields of the First World War.", "The petals are folded in the bud without any order, so they open creased, like a shirt from a suitcase."],
    look: "Four thin petals around a ring of dark stamens and a flat topped pod.", used: "Winter beds and remembrance.", grow: "Scatter the seed in October and do not cover it.", cut: "Pass the cut end through a flame for a few seconds to seal it.",
  },
  {
    id: "daffodil", name: "Daffodil", latin: "Narcissus", family: "Amaryllidaceae", local: "Nargis",
    colours: ["yellow", "white"], months: [1, 2, 3], where: "hills", scent: 2, pets: 2, vase: 5, price: 50, sun: "Half a day", water: "While growing", height: "20 to 45 cm",
    line: "Its sap shortens the life of everything else in the vase.",
    about: ["Cut daffodils leak a slippery sap that blocks the stems of other flowers. Stand them alone for a day, and don't recut them before mixing.", "The trumpet is called a corona. Hardly any other flower has one. It grows as a part of its own, separate from both the petals and the stamens."],
    look: "Six petals around a single ruffled trumpet.", used: "The first cut flower of spring.", grow: "Let the leaves die down by themselves. They feed next year's bulb.", cut: "Stand alone in water for 24 hours first.",
  },
];
