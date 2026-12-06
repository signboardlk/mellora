/* ============================================================================================
   SHOP SETTINGS: the one file to change for each seller.
   Everything the customer sees comes from here: name, town, hero flavours, menu, designs,
   order-form options, prices and the WhatsApp number. Prices are in rupees, whole numbers.
   ============================================================================================ */
window.SHOP = {
  name: "Mellora Cakes",
  short: "Mellora",
  town: "",                    // the seller's town, e.g. "Negombo"; leave "" to show no town anywhere
  // WhatsApp number that receives orders: country code + number, no "+" or spaces
  whatsapp: "94728728483",
  sounds: true,                // soft tick and chime sounds on taps (visitors can turn them off)
  // Facebook page: the reviews button, the menu and the footer link here
  facebook: "https://web.facebook.com/people/Signboard-Websites/61596512963866/",
  leadDays: 2,                 // earliest order date = today + this many days
  advance: "50%",              // advance asked when the order is confirmed
  hours: "Pickup 9 am to 7 pm, every day",
  deliveryArea: "In town and up to 8 km around it",
  deliveryNote: "Delivery charge depends on the distance and is confirmed on WhatsApp.",

  // ---------- the seller: photo and a short story ----------
  baker: {
    name: "Dilini",
    photo: "img/baker-1", photo2: "img/baker-2",
    alt: "Dilini holding a birthday cake with pink butter cream roses in her kitchen",
    alt2: "Dilini piping pink butter cream onto a cake",
    title: "Hi, I'm Dilini. I bake every cake myself.",
    story: [
      "It started with my daughter's first birthday cake. Friends asked who made it, then their friends asked, and the orders never stopped.",
      "Every cake is made to order in my home kitchen, decorated by hand, and photographed for you on WhatsApp before it leaves."
    ]
  },

  // ---------- reviews: copied from the seller's Facebook page (name, stars, words, cake photo) ----------
  reviewsSample: true,         // the demo shows a "Sample reviews" label; set false for a real seller
  reviews: [
    { name: "Nadeesha P.", stars: 5, text: "Ordered the teddy bear cake for my son's 3rd birthday. It looked exactly like the photo and tasted even better. The kids loved it.", photo: "img/kids-teddy" },
    { name: "Ruwan S.",    stars: 5, text: "Sent a photo of the design I wanted and got the price on WhatsApp in ten minutes. Delivered on time, beautifully packed.", photo: "img/photo-cake-1" },
    { name: "Ishara F.",   stars: 5, text: "The strawberry cream cake is so fresh and light. This is our family's birthday cake now.", photo: "img/strawberry" },
    { name: "Kasun & Tharushi", stars: 5, text: "Our two-tier wedding cake was perfect. The tasting before the day helped us pick the flavours.", photo: "img/wedding-blush" },
    { name: "Malsha R.",   stars: 5, text: "Eggless chocolate cupcakes for the office. Nobody believed they were eggless.", photo: "img/cupcakes-raspberry" }
  ],

  // Owner panel (optional): a published Google Sheet CSV link. When set, the menu is read
  // from the sheet (columns: name, price, photo, about, collections, available).
  sheetCsv: "",

  // ---------- hero: one scene per flavour (3 to 5 scenes) ----------
  hero: {
    title: "Home-made cakes, baked to order",
    lead: "Pick a cake, choose a design or describe your own. You see the price as you go, and the order arrives on our WhatsApp, complete.",
    seconds: 5,                // time on each flavour before it switches
    scenes: [
      { flavour: "Chocolate",  word: "Chocolate",  bg: "#E8D6CB", ink: "#6B4A3E", from: 4250,
        cake: "img/hero-chocolate", alt: "A slice of chocolate layer cake with chocolate frosting on a white plate",
        floats: ["img/ing-chocolate-2", "img/ing-chocolate-1", "img/ing-chocolate-2", "img/ing-chocolate-1", "img/ing-chocolate-2"] },
      { flavour: "Strawberry", word: "Strawberry", bg: "#F7C8D3", ink: "#B46A72", from: 4300,
        cake: "img/hero-strawberry", alt: "A slice of strawberry mousse cake with fresh strawberries on a white plate",
        floats: ["img/ing-strawberry-1", "img/ing-strawberry-2", "img/ing-strawberry-1", "img/ing-strawberry-2", "img/ing-strawberry-1"] },
      { flavour: "Vanilla",    word: "Vanilla",    bg: "#F8E8C6", ink: "#C9A469", from: 3950,
        cake: "img/hero-vanilla", alt: "A slice of vanilla sponge cake with cream layers and a mint leaf on a white plate",
        floats: ["img/ing-vanilla-2", "img/ing-vanilla-1", "img/ing-vanilla-2", "img/ing-vanilla-1", "img/ing-vanilla-2"] },
      { flavour: "Pistachio",  word: "Pistachio",  bg: "#DCE3C6", ink: "#7E8E58", from: 4650,
        cake: "img/hero-pistachio", alt: "A slice of pistachio cheesecake topped with pistachios on a white plate",
        floats: ["img/ing-pistachio-1", "img/ing-pistachio-2", "img/ing-pistachio-1", "img/ing-pistachio-2", "img/ing-pistachio-1"] }
    ]
  },

  // ---------- collections: the tabs above the menu and the designs ----------
  collections: ["Birthday", "Wedding", "Celebration", "Photo cakes", "Kids", "Cupcakes"],

  // ---------- menu: price = 1 kg price (cakes) or price of the box (cupcakes) ----------
  menu: [
    { id: "strawberry", name: "Strawberry cream cake", price: 4850, collections: ["Birthday", "Celebration"], about: "Vanilla sponge, fresh cream and strawberries", photo: "img/strawberry", flavour: "Strawberry", bestseller: 1 },
    { id: "chocolate",  name: "Chocolate fudge cake",  price: 4650, collections: ["Birthday", "Celebration"], about: "Three layers with chocolate fudge icing", photo: "img/chocolate", flavour: "Chocolate", bestseller: 2 },
    { id: "teddy",      name: "Teddy bear party cake", price: 6950, collections: ["Kids", "Birthday"], about: "Two tiers with sugar teddies and the age on top", photo: "img/kids-teddy", flavour: "Vanilla", bestseller: 3 },
    { id: "rosette",    name: "Rosette birthday cake", price: 4250, collections: ["Birthday"], about: "Butter cream roses in any three colours", photo: "img/rosette", flavour: "Vanilla" },
    { id: "mango",      name: "Mango celebration cake", price: 4450, collections: ["Celebration"], about: "Mango cream, with your message on top", photo: "img/mango", flavour: "Mango" },
    { id: "coffee",     name: "Coffee gateau",         price: 4350, collections: ["Celebration"], about: "Coffee sponge with mocha butter cream", photo: "img/slice", flavour: "Coffee" },
    { id: "sunset",     name: "Photo print cake",      price: 5250, collections: ["Photo cakes", "Birthday"], about: "Your photo printed on top, sent on WhatsApp", photo: "img/photo-cake-1", flavour: "Vanilla" },
    { id: "wedding3",   name: "Three-tier wedding cake", price: 28500, collections: ["Wedding"], about: "Serves about 120, with a tasting before the day", photo: "img/wedding", flavour: "Vanilla", fixed: true },
    { id: "wedding2",   name: "Blush two-tier cake",   price: 16500, collections: ["Wedding", "Celebration"], about: "Serves about 60, fresh roses on top", photo: "img/wedding-blush", flavour: "Vanilla", fixed: true },
    { id: "cup-rasp",   name: "Raspberry chocolate cupcakes", price: 1650, collections: ["Cupcakes"], about: "Box of 6, chocolate with raspberry butter cream", photo: "img/cupcakes-raspberry", flavour: "Chocolate", cupcakes: 6 },
    { id: "cup-van",    name: "Vanilla swirl cupcakes", price: 2550, collections: ["Cupcakes", "Kids"], about: "Box of 12, vanilla with a tall butter cream swirl", photo: "img/cupcakes-vanilla", flavour: "Vanilla", cupcakes: 12 }
  ],

  // ---------- designs: the baker's own design photos. add = design price on top of the cake ----------
  designs: [
    { code: "D01", name: "Princess dress",     collection: "Birthday",    add: 2500, photo: "img/design-dress" },
    { code: "D02", name: "Garden tiers",       collection: "Wedding",     add: 4500, photo: "img/design-garden-tiers" },
    { code: "D03", name: "Rosette crown",      collection: "Celebration", add: 1200, photo: "img/design-rosette-crown" },
    { code: "D04", name: "Sprinkle party",     collection: "Kids",        add: 900,  photo: "img/design-sprinkles" },
    { code: "D05", name: "Name and roses",     collection: "Birthday",    add: 800,  photo: "img/design-name-roses" },
    { code: "D06", name: "Couple topper",      collection: "Wedding",     add: 3500, photo: "img/design-topper" },
    { code: "D07", name: "Mango and name",     collection: "Celebration", add: 700,  photo: "img/design-mango" },
    { code: "D08", name: "Flower photo print", collection: "Photo cakes", add: 1300, photo: "img/photo-cake-2" }
  ],

  // ---------- order form ----------
  builder: {
    cakeCounts: [1, 2, 3],
    cupcakeCounts: [6, 12, 24],          // plus "Other" (6 or more)
    cupcakeBase: 180,                    // one vanilla cupcake; flavours add cupAdd
    sizes:   [ { label: "1 kg", kg: 1, serves: "8 to 10", price: 3950 }, { label: "1.5 kg", kg: 1.5, serves: "12 to 15", price: 5850 },
               { label: "2 kg", kg: 2, serves: "16 to 20", price: 7650 }, { label: "3 kg", kg: 3, serves: "25 to 30", price: 11250 },
               { label: "Two tiers, 3 kg", kg: 3, serves: "30 to 35", price: 14850 } ],
    shapes:  [ { label: "Round", price: 0 }, { label: "Square", price: 250 }, { label: "Heart", price: 450 }, { label: "Number", price: 950 } ],
    flavours:[ { label: "Vanilla", perKg: 0, cupAdd: 0 }, { label: "Chocolate", perKg: 300, cupAdd: 20 }, { label: "Strawberry", perKg: 350, cupAdd: 20 },
               { label: "Pistachio", perKg: 700, cupAdd: 60 }, { label: "Coffee", perKg: 250, cupAdd: 20 }, { label: "Mango", perKg: 350, cupAdd: 20 },
               { label: "Red velvet", perKg: 550, cupAdd: 40 } ],
    icings:  [ { label: "Butter cream", perKg: 0 }, { label: "Fresh cream", perKg: 350 }, { label: "Fondant", perKg: 900 } ],
    occasions: ["Birthday", "Wedding", "Engagement", "Anniversary", "Kids' party", "Other"],
    describeHints: ["Theme or character", "Colours", "Decorations", "Anything else"],
    toppings: [ { label: "Fresh fruit", price: 650 }, { label: "Chocolate drip", price: 550 }, { label: "Sprinkles", price: 250 }, { label: "Macarons", price: 900 } ],
    extras:   [ { label: "Name topper", price: 650 }, { label: "Fresh flowers", price: 950 }, { label: "Sparkler candles", price: 350 }, { label: "Gift box and card", price: 450 } ],
    times:    ["Morning, 9 to 12", "Afternoon, 12 to 4", "Evening, 4 to 7"],
    messageMax: 30
  },

  faq: [
    { q: "How early should I order?", a: "At least 2 days before. Wedding and tiered cakes need 2 weeks, with a tasting first." },
    { q: "How do I pay?", a: "A 50% advance by bank transfer confirms the order. The rest is paid at pickup or delivery." },
    { q: "Can you make it eggless?", a: "Yes, most cakes and all cupcakes. Tick \"Eggless\" in the order form." },
    { q: "Can I send my own design photo?", a: "Yes. Tick \"I have a photo\" and send it in the WhatsApp chat right after your order." },
    { q: "Is the price on the site final?", a: "For menu cakes and listed designs, yes. A described or photo design starts at the price shown, and the final price is confirmed on WhatsApp." }
  ]
};
