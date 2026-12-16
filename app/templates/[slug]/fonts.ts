/**
 * Fonts for the concept websites, downloaded at build time and served from this site.
 * Nothing is preloaded: a page fetches only the two it uses.
 */
import {
  Alfa_Slab_One,
  Anybody,
  Archivo,
  Baloo_2,
  Bebas_Neue,
  Big_Shoulders,
  Bodoni_Moda,
  Bowlby_One,
  Bricolage_Grotesque,
  Caprasimo,
  Chivo,
  Chonburi,
  Climate_Crisis,
  Cormorant_Garamond,
  DM_Sans,
  Dela_Gothic_One,
  Familjen_Grotesk,
  Figtree,
  Fraunces,
  Fredoka,
  Gasoek_One,
  Geist,
  Geologica,
  Gloock,
  Hanken_Grotesk,
  Instrument_Sans,
  Instrument_Serif,
  Inter,
  Italiana,
  JetBrains_Mono,
  Krona_One,
  Libre_Caslon_Display,
  Libre_Franklin,
  Limelight,
  Manrope,
  Martian_Mono,
  Michroma,
  Newsreader,
  Oswald,
  Outfit,
  Playfair_Display,
  Red_Hat_Display,
  Rozha_One,
  Shrikhand,
  Sora,
  Space_Grotesk,
  Syne,
  Tenor_Sans,
  Unbounded,
  Yeseva_One,
  Young_Serif,
} from "next/font/google";

const alfaslab = Alfa_Slab_One({ weight: "400", variable: "--f-alfaslab", preload: false });
const anybody = Anybody({ style: ["normal", "italic"], variable: "--f-anybody", preload: false });
const archivo = Archivo({ variable: "--f-archivo", preload: false });
const baloo = Baloo_2({ variable: "--f-baloo", preload: false });
const bebas = Bebas_Neue({ weight: "400", variable: "--f-bebas", preload: false });
const bigshoulders = Big_Shoulders({ variable: "--f-bigshoulders", preload: false });
const bodoni = Bodoni_Moda({ style: ["normal", "italic"], variable: "--f-bodoni", preload: false });
const bowlby = Bowlby_One({ weight: "400", variable: "--f-bowlby", preload: false });
const bricolage = Bricolage_Grotesque({ variable: "--f-bricolage", preload: false });
const caprasimo = Caprasimo({ weight: "400", variable: "--f-caprasimo", preload: false });
const caslon = Libre_Caslon_Display({ weight: "400", variable: "--f-caslon", preload: false });
const chivo = Chivo({ variable: "--f-chivo", preload: false });
const chonburi = Chonburi({ weight: "400", variable: "--f-chonburi", preload: false });
const climate = Climate_Crisis({ weight: "400", variable: "--f-climate", preload: false });
const cormorant = Cormorant_Garamond({ style: ["normal", "italic"], variable: "--f-cormorant", preload: false });
const dela = Dela_Gothic_One({ weight: "400", variable: "--f-dela", preload: false });
const dmsans = DM_Sans({ variable: "--f-dmsans", preload: false });
const familjen = Familjen_Grotesk({ variable: "--f-familjen", preload: false });
const figtree = Figtree({ variable: "--f-figtree", preload: false });
const fraunces = Fraunces({ style: ["normal", "italic"], variable: "--f-fraunces", preload: false });
const fredoka = Fredoka({ variable: "--f-fredoka", preload: false });
/** Fraunces with its soft corners, for a rounder voice. */
const soft = Fraunces({ axes: ["SOFT", "WONK"], variable: "--f-soft", preload: false });
const gasoek = Gasoek_One({ weight: "400", variable: "--f-gasoek", preload: false });
const geologica = Geologica({ variable: "--f-geologica", preload: false });
const gloock = Gloock({ weight: "400", variable: "--f-gloock", preload: false });
const geist = Geist({ variable: "--f-geist", preload: false });
const hanken = Hanken_Grotesk({ variable: "--f-hanken", preload: false });
const instrument = Instrument_Serif({ weight: "400", style: ["normal", "italic"], variable: "--f-instrument", preload: false });
const inter = Inter({ variable: "--f-inter", preload: false });
const italiana = Italiana({ weight: "400", variable: "--f-italiana", preload: false });
const jetbrains = JetBrains_Mono({ variable: "--f-jetbrains", preload: false });
const krona = Krona_One({ weight: "400", variable: "--f-krona", preload: false });
const libre = Libre_Franklin({ variable: "--f-libre", preload: false });
const limelight = Limelight({ weight: "400", variable: "--f-limelight", preload: false });
const manrope = Manrope({ variable: "--f-manrope", preload: false });
const martian = Martian_Mono({ variable: "--f-martian", preload: false });
const michroma = Michroma({ weight: "400", variable: "--f-michroma", preload: false });
const isans = Instrument_Sans({ variable: "--f-isans", preload: false });
const newsreader = Newsreader({ style: ["normal", "italic"], variable: "--f-newsreader", preload: false });
const oswald = Oswald({ variable: "--f-oswald", preload: false });
const outfit = Outfit({ variable: "--f-outfit", preload: false });
const playfair = Playfair_Display({ style: ["normal", "italic"], variable: "--f-playfair", preload: false });
const redhat = Red_Hat_Display({ variable: "--f-redhat", preload: false });
const rozha = Rozha_One({ weight: "400", variable: "--f-rozha", preload: false });
const shrikhand = Shrikhand({ weight: "400", variable: "--f-shrikhand", preload: false });
const sora = Sora({ variable: "--f-sora", preload: false });
const space = Space_Grotesk({ variable: "--f-space", preload: false });
const syne = Syne({ variable: "--f-syne", preload: false });
const tenor = Tenor_Sans({ weight: "400", variable: "--f-tenor", preload: false });
const unbounded = Unbounded({ variable: "--f-unbounded", preload: false });
const yeseva = Yeseva_One({ weight: "400", variable: "--f-yeseva", preload: false });
const youngserif = Young_Serif({ weight: "400", variable: "--f-youngserif", preload: false });

export const fontVariables = [
  alfaslab,
  anybody,
  archivo,
  baloo,
  bebas,
  bigshoulders,
  bodoni,
  bowlby,
  bricolage,
  caprasimo,
  caslon,
  chivo,
  chonburi,
  climate,
  cormorant,
  dela,
  dmsans,
  familjen,
  figtree,
  fraunces,
  fredoka,
  gasoek,
  geologica,
  gloock,
  geist,
  hanken,
  isans,
  instrument,
  inter,
  italiana,
  jetbrains,
  krona,
  libre,
  limelight,
  manrope,
  martian,
  michroma,
  newsreader,
  oswald,
  outfit,
  playfair,
  redhat,
  rozha,
  shrikhand,
  soft,
  sora,
  space,
  syne,
  tenor,
  unbounded,
  yeseva,
  youngserif,
]
  .map((font) => font.variable)
  .join(" ");
