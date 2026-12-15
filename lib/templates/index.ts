import "server-only";
import { creativeBusiness } from "./creative-business";
import { foodHealth } from "./food-health";
import { learnTravel } from "./learn-travel";
import { originals } from "./originals";
import { propertyTech } from "./property-tech";
import { sportFashion } from "./sport-fashion";

/** Finished HTML of every concept website, by slug. */
export const designs: Record<string, string> = {
  ...originals,
  ...foodHealth,
  ...propertyTech,
  ...sportFashion,
  ...learnTravel,
  ...creativeBusiness,
};
