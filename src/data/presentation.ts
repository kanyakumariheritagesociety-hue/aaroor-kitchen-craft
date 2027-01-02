/**
 * The words of the presentation.
 *
 * `say` is what the voice reads and what the captions show. `scene` picks the
 * animation behind it (0 pouch, 1 spin, 2 flavour, 3 pour, 4 cook, 5 serve,
 * 6 promise, 7 all sauces).
 *
 * Recorded voice: put a file named after the slide id in src/assets/voice,
 * for example src/assets/voice/welcome.mp3. It is used while the words of that
 * slide are unchanged; otherwise the browser reads the text.
 */
export interface Slide {
  id: string;
  scene: number;
  title: string;
  say: string;
}

export const SLIDES: Slide[] = [
  {
    id: "welcome",
    scene: 0,
    title: "Vanakkam, and welcome.",
    say: "Vanakkam! Welcome to Aaroor Granmaas. Come in, sit with us for a moment, and let us tell you a story about food, and the family behind it.",
  },
  {
    id: "beginning",
    scene: 1,
    title: "It began with a mother.",
    say: "It begins in a small village called Aaroor, in Thiruvarur, Tamil Nadu. In a warm kitchen there, Mrs Anjammal cooked for the people she loved. No shortcuts. No hurry. Just patience, and a whole lot of heart.",
  },
  {
    id: "founder",
    scene: 0,
    title: "Her son carried it forward.",
    say: "Her son, Chef Senthilkumar, never forgot those flavours. So he made a promise: to bring his mother's cooking to every kitchen, exactly the way she made it. That is how Granmaas was born.",
  },
  {
    id: "flavour",
    scene: 2,
    title: "The slow part is done.",
    say: "Good food takes time. The roasting, the grinding, the slow blending. We do all of that for you, and we pour every bit of that flavour into one rich, ready paste.",
  },
  {
    id: "pour",
    scene: 3,
    title: "Cut it. Pour it. Sorted.",
    say: "And then, it is your turn. Just cut the corner, and pour. Look at that! No grinding, no marinating, no long list of things to buy.",
  },
  {
    id: "cook",
    scene: 4,
    title: "Let it bubble.",
    say: "Add your vegetables, your meat, your fish or your paneer. Give it a slow stir, and let it bubble away. Soon, the whole house begins to smell like home.",
  },
  {
    id: "serve",
    scene: 5,
    title: "Now, the best part.",
    say: "Thirty minutes. That is all it takes. Lift the cloth, call everyone to the table, and watch their faces. Tastes like someone spent the whole day cooking, doesn't it?",
  },
  {
    id: "promise",
    scene: 6,
    title: "Made with care.",
    say: "We are proud of what goes in, and just as proud of what stays out. No artificial colours, no artificial flavours, and no preservatives. Every pouch keeps for eighteen months, and every batch tastes the same.",
  },
  {
    id: "range",
    scene: 7,
    title: "Thirty-four favourites.",
    say: "Biryanis, gravies, kulambu, kebabs, rice mixes, pastes, even Indo-Chinese. Thirty-four sauces in all. Go on, find your favourite. We are still arguing about ours!",
  },
  {
    id: "world",
    scene: 1,
    title: "From Chennai, to you.",
    say: "Today, from our kitchen in Chennai, we cook for families, restaurants, hotels and shops, in India, in the United Kingdom, and far beyond.",
  },
  {
    id: "thanks",
    scene: 0,
    title: "From our family, to yours.",
    say: "So the next time you miss home, open a pouch of Granmaas. From our family to yours, thank you. Nandri. We cannot wait to cook with you.",
  },
];

export const SCENE_NAMES = ["The pouch", "The pouch, turning", "The flavour", "Pouring", "Cooking", "Serving", "Our promise", "All sauces"];
