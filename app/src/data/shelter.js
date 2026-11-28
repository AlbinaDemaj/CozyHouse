const img = (n) => `./images/${n}.webp`;

export const shelter = {
  name: "Cozy House",
  address: "Rruga e Veternikut 8, 10000 Prishtinë, Kosovo",
  phone: "+383 44 300 210",
  phoneHref: "tel:+38344300210",
  email: "hello@cozyhouse.example",
  hours: [["Tue – Fri", "12:00 – 18:00"], ["Sat – Sun", "10:00 – 16:00"], ["Monday", "Closed to visitors"]],
  mapEmbed: "https://www.openstreetmap.org/export/embed.html?bbox=21.1500%2C42.6400%2C21.1800%2C42.6560&layer=mapnik&marker=42.6480%2C21.1650",
};

/*
 * Animals in our care. ageMonths is at the time of listing; arrivedDaysAgo is
 * used for "waiting the longest". Traits are 1-5.
 */
export const pets = [
  {
    id: "karime", name: "Karime", species: "dog", breed: "Staffordshire terrier mix", sex: "female", ageMonths: 26, size: "medium", colour: "Tan & white",
    images: [img("pet-karime"), img("pet-karime-bw")], status: "available", arrivedDaysAgo: 142, urgent: true, fee: 60,
    traits: { energy: 4, affection: 5, independence: 2, playfulness: 5 },
    goodWith: { kids: true, dogs: true, cats: false }, garden: "preferred", firstTimeOk: true, aloneHours: 4,
    health: { vaccinated: true, neutered: true, microchipped: true, notes: "Fit and healthy. Mild chicken allergy, eats a lamb-based diet." },
    story: "Karime was found tied to a fence near Fushë Kosovë and has been with us the longest. She greets every volunteer like they've been away for a year, knows sit, paw and down, and would love a family who'll take her on long walks.",
  },
  {
    id: "bruno", name: "Bruno", species: "dog", breed: "Pit bull mix", sex: "male", ageMonths: 38, size: "medium", colour: "Fawn",
    images: [img("pet-bruno")], status: "available", arrivedDaysAgo: 64, fee: 60,
    traits: { energy: 3, affection: 5, independence: 3, playfulness: 4 },
    goodWith: { kids: true, dogs: false, cats: false }, garden: "preferred", firstTimeOk: false, aloneHours: 5,
    health: { vaccinated: true, neutered: true, microchipped: true, notes: "Healthy. Needs to be the only dog." },
    story: "Bruno is a gentle clown who will wear any hat you give him. He's nervous of other dogs, so he's looking for a home where he's the only pet and the centre of attention.",
  },
  {
    id: "woody", name: "Woody", species: "dog", breed: "Shih Tzu mix", sex: "male", ageMonths: 14, size: "small", colour: "White & cream",
    images: [img("pet-woody"), img("pet-woody-2")], status: "available", arrivedDaysAgo: 21, fee: 80,
    traits: { energy: 4, affection: 4, independence: 2, playfulness: 5 },
    goodWith: { kids: true, dogs: true, cats: true }, garden: "no", firstTimeOk: true, aloneHours: 3,
    health: { vaccinated: true, neutered: true, microchipped: true, notes: "Needs a groom every 6–8 weeks." },
    story: "Woody is small, bouncy and convinced every leaf is a toy. He's happy in an apartment, gets on with everyone and is a great first dog.",
  },
  {
    id: "snow", name: "Snow", species: "dog", breed: "Samoyed mix", sex: "female", ageMonths: 30, size: "large", colour: "White",
    images: [img("pet-snow")], status: "available", arrivedDaysAgo: 38, fee: 70,
    traits: { energy: 3, affection: 5, independence: 3, playfulness: 3 },
    goodWith: { kids: true, dogs: true, cats: true }, garden: "required", firstTimeOk: true, aloneHours: 4,
    health: { vaccinated: true, neutered: true, microchipped: true, notes: "Sheds a lot. Loves a brush." },
    story: "Snow came to us when her owner moved abroad. She's calm indoors, gentle with children and happiest lying in the sun. Her favourite accessory is a pair of heart sunglasses (photo evidence).",
  },
  {
    id: "biscuit", name: "Biscuit", species: "dog", breed: "Beagle mix", sex: "male", ageMonths: 60, size: "medium", colour: "Tricolour",
    images: [img("pet-biscuit")], status: "available", arrivedDaysAgo: 95, fee: 50,
    traits: { energy: 2, affection: 4, independence: 4, playfulness: 3 },
    goodWith: { kids: true, dogs: true, cats: true }, garden: "preferred", firstTimeOk: true, aloneHours: 5,
    health: { vaccinated: true, neutered: true, microchipped: true, notes: "A little overweight; on a diet." },
    story: "Biscuit is a professional sniffer and part-time couch potato. He's a relaxed older gentleman who'd suit a quieter home that still enjoys a daily walk.",
  },
  {
    id: "maya-rocky", name: "Maya & Rocky", species: "dog", breed: "Shepherd mixes (bonded pair)", sex: "pair", ageMonths: 48, size: "large", colour: "Golden & brown",
    images: [img("pet-maya-rocky")], status: "available", arrivedDaysAgo: 120, urgent: true, fee: 90, bonded: true,
    traits: { energy: 5, affection: 4, independence: 3, playfulness: 5 },
    goodWith: { kids: true, dogs: true, cats: false }, garden: "required", firstTimeOk: false, aloneHours: 4,
    health: { vaccinated: true, neutered: true, microchipped: true, notes: "Both healthy and very fit." },
    story: "Maya and Rocky grew up together in the mountains above Brezovica and must be adopted together. They're happiest outdoors, love snow and would be perfect for an active family with a garden.",
  },
  {
    id: "honey", name: "Honey", species: "dog", breed: "Golden retriever mix", sex: "female", ageMonths: 4, size: "large", colour: "Golden",
    images: [img("pet-honey")], status: "available", arrivedDaysAgo: 12, fee: 120,
    traits: { energy: 5, affection: 5, independence: 1, playfulness: 5 },
    goodWith: { kids: true, dogs: true, cats: true }, garden: "preferred", firstTimeOk: true, aloneHours: 2,
    health: { vaccinated: true, neutered: false, microchipped: true, notes: "Neutering included at 6 months; second vaccines due soon." },
    story: "Honey is the last of a litter of five and grew up sharing a bed with our office cat. Expect chewed slippers, lots of naps and a lifetime of loyalty.",
  },
  {
    id: "tiger", name: "Tiger", species: "cat", breed: "Domestic shorthair (tabby)", sex: "male", ageMonths: 62, size: "medium", colour: "Brown tabby",
    images: [img("pet-tiger"), img("pet-tiger-2")], status: "available", arrivedDaysAgo: 77, fee: 40,
    traits: { energy: 3, affection: 3, independence: 4, playfulness: 3 },
    goodWith: { kids: true, dogs: false, cats: true }, garden: "preferred", firstTimeOk: true, aloneHours: 8,
    health: { vaccinated: true, neutered: true, microchipped: true, notes: "Healthy. Has one slightly bent ear from a past scrap." },
    story: "Tiger is a dignified street cat who has decided that indoors is, in fact, rather nice. He talks a lot at dinner time and loves a sunny windowsill.",
  },
  {
    id: "luna", name: "Luna", species: "cat", breed: "British shorthair mix", sex: "female", ageMonths: 48, size: "medium", colour: "Blue grey",
    images: [img("pet-luna"), img("pet-luna-2")], status: "available", arrivedDaysAgo: 33, fee: 50,
    traits: { energy: 2, affection: 5, independence: 3, playfulness: 2 },
    goodWith: { kids: true, dogs: true, cats: true }, garden: "no", firstTimeOk: true, aloneHours: 8,
    health: { vaccinated: true, neutered: true, microchipped: true, notes: "Healthy indoor cat." },
    story: "Luna is calm and affectionate. She'll follow you from room to room and fall asleep on whatever you're reading. Perfect for an apartment.",
  },
  {
    id: "mango", name: "Mango", species: "cat", breed: "Domestic shorthair (ginger)", sex: "male", ageMonths: 11, size: "small", colour: "Ginger",
    images: [img("pet-mango")], status: "available", arrivedDaysAgo: 18, fee: 45,
    traits: { energy: 5, affection: 4, independence: 2, playfulness: 5 },
    goodWith: { kids: true, dogs: true, cats: true }, garden: "no", firstTimeOk: true, aloneHours: 6,
    health: { vaccinated: true, neutered: true, microchipped: true, notes: "Healthy, very playful." },
    story: "Mango is a whirlwind with whiskers. He chases everything, purrs like an engine and would love another young cat to play with.",
  },
  {
    id: "pearl", name: "Pearl", species: "cat", breed: "Turkish Angora mix", sex: "female", ageMonths: 96, size: "small", colour: "White",
    images: [img("pet-pearl")], status: "available", arrivedDaysAgo: 160, urgent: true, fee: 20,
    traits: { energy: 1, affection: 4, independence: 4, playfulness: 1 },
    goodWith: { kids: false, dogs: false, cats: true }, garden: "no", firstTimeOk: true, aloneHours: 8,
    health: { vaccinated: true, neutered: true, microchipped: true, notes: "Partially deaf in one ear; needs a quiet home. Senior health check done." },
    story: "Pearl is a gentle senior lady who has been overlooked for months. She asks for very little: a soft blanket, a quiet home and someone to sit with in the evening.",
  },
];

export const findPet = (id) => pets.find((p) => p.id === id);

export const ageLabel = (m) => (m < 12 ? `${m} month${m === 1 ? "" : "s"}` : `${Math.floor(m / 12)} year${m >= 24 ? "s" : ""}${m % 12 && m < 36 ? ` ${m % 12} mo` : ""}`);
export const ageGroup = (m) => (m < 12 ? "baby" : m < 36 ? "young" : m < 96 ? "adult" : "senior");

/* Match quiz: each answer adjusts the score of pets that fit or don't. */
export const quiz = [
  { id: "species", q: "Are you looking for a dog or a cat?", options: [["dog", "A dog"], ["cat", "A cat"], ["any", "Open to both"]] },
  { id: "home", q: "Where do you live?", options: [["apartment", "Apartment"], ["house-small", "House with a small yard"], ["house-garden", "House with a big garden"]] },
  { id: "kids", q: "Are there children at home?", options: [["yes", "Yes"], ["visits", "Sometimes visiting"], ["no", "No"]] },
  { id: "pets", q: "Do you have other pets?", options: [["dog", "A dog"], ["cat", "A cat"], ["none", "No other pets"]] },
  { id: "activity", q: "How active is your daily life?", options: [["low", "Relaxed, short walks"], ["mid", "Daily walks, weekend outings"], ["high", "Running, hiking, always outdoors"]] },
  { id: "alone", q: "How long would they be home alone on a normal day?", options: [[2, "Rarely alone"], [5, "Up to 5 hours"], [8, "A full working day"]] },
  { id: "experience", q: "Have you had pets before?", options: [["first", "This would be my first"], ["some", "Yes, a few"], ["lots", "I've had pets all my life"]] },
];

export function matchScore(pet, a) {
  let score = 100;
  const why = [];
  const no = (pts, reason) => {
    score -= pts;
    why.push({ ok: false, text: reason });
  };
  const yes = (text) => why.push({ ok: true, text });
  if (a.species && a.species !== "any" && a.species !== pet.species) score -= 100;
  if (a.home === "apartment" && pet.garden === "required") no(40, "Needs a garden");
  else if (a.home === "house-garden" && pet.garden !== "no") yes("Will love your garden");
  else if (a.home === "apartment" && pet.garden === "no") yes("Happy in an apartment");
  if (a.kids !== "no" && !pet.goodWith.kids) no(35, "Better without children");
  else if (a.kids === "yes" && pet.goodWith.kids) yes("Great with children");
  if (a.pets === "dog") pet.goodWith.dogs ? yes("Gets on with dogs") : no(45, "Needs to be the only dog");
  if (a.pets === "cat") pet.goodWith.cats ? yes("Gets on with cats") : no(45, "Not good with cats");
  const level = { low: 2, mid: 3.5, high: 5 }[a.activity];
  if (level) {
    const diff = Math.abs(level - pet.traits.energy);
    if (diff >= 2.5) no(25, pet.traits.energy > level ? "Needs more exercise" : "Prefers a calmer pace");
    else if (diff <= 1) yes("Energy level matches yours");
  }
  if (a.alone && a.alone > pet.aloneHours) no(Math.min(30, (a.alone - pet.aloneHours) * 8), "Doesn't like long hours alone");
  if (a.experience === "first" && !pet.firstTimeOk) no(25, "Best with an experienced owner");
  else if (a.experience === "first" && pet.firstTimeOk) yes("Good for a first-time owner");
  return { score: Math.max(0, Math.min(100, score)), why };
}

export const stories = [
  { name: "Snowy", family: "The Krasniqi family", image: img("story-snowy"), text: "We came to visit one dog and left with the one who wouldn't stop licking my hand. Snowy runs the house now, and we wouldn't have it any other way.", year: 2025 },
  { name: "Milo", family: "Arta, Gjakova", image: img("story-milo"), text: "Milo was scared of everything when I met him. Six months later he sleeps on my bed and steals socks. The team checked in on us every week at first.", year: 2025 },
  { name: "Bear", family: "Dren & Lira, Prishtinë", image: img("story-forest"), text: "Autumn walks in Gërmia are our favourite thing now. Bear was the shelter's 'difficult' dog. He just needed a quiet home.", year: 2024 },
];

export const funds = [
  { id: "general", label: "Where it's needed most" },
  { id: "vet", label: "Vet care & surgeries" },
  { id: "food", label: "Food for a month" },
  { id: "rescue", label: "Rescue van fuel" },
];

export const impact = [
  [10, "feeds a dog for a week"],
  [25, "covers vaccinations for one animal"],
  [60, "pays for a neutering operation"],
  [150, "funds an emergency vet visit"],
];

export const MONTHLY_GOAL = 6000;

export const supplies = [
  { id: "dry-food", item: "Dry dog food (15 kg bag)", needed: 40, price: 38 },
  { id: "cat-food", item: "Wet cat food (box of 24)", needed: 30, price: 22 },
  { id: "litter", item: "Cat litter (10 l)", needed: 25, price: 9 },
  { id: "blankets", item: "Blankets & towels", needed: 60, price: 0 },
  { id: "leads", item: "Leads and harnesses", needed: 20, price: 15 },
  { id: "toys", item: "Chew toys & cat toys", needed: 50, price: 6 },
  { id: "meds", item: "Flea & tick treatment", needed: 35, price: 14 },
  { id: "bowls", item: "Steel bowls", needed: 30, price: 5 },
];

export const faqs = [
  { q: "How does adoption work?", a: "Find a pet, send an application, meet them at the shelter, we do a short home check (video call is fine), and then they go home with you. It usually takes one to two weeks." },
  { q: "What does the adoption fee cover?", a: "Vaccinations, microchip, neutering, flea and worm treatment, a health check and a starter bag of food. It covers only part of what we spend on each animal." },
  { q: "Can I adopt if I rent?", a: "Yes, with your landlord's written permission. We'll ask for it during the home check." },
  { q: "What if it doesn't work out?", a: "Every Cozy House animal can always come back to us. We'd rather help you rehome safely than have a pet end up on the street." },
  { q: "Can I adopt from outside Kosovo?", a: "Sometimes, for the region (Albania, North Macedonia, Montenegro). Pets need a pet passport and rabies titre test, which takes about four months." },
];
