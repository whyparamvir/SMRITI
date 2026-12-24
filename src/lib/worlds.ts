import type { World } from "./types";
import { alice } from "./worlds/alice";
import { dracula } from "./worlds/dracula";
import { jungle } from "./worlds/jungle";
import { kabuli } from "./worlds/kabuli";
import { leaf } from "./worlds/leaf";
import { monkey } from "./worlds/monkey";
import { oz } from "./worlds/oz";
import { pan } from "./worlds/pan";
import { rain } from "./worlds/rain";

/** The built-in worlds, all in our own words: three short ones for children, and then the books. */
export const WORLDS: World[] = [monkey, leaf, rain, kabuli, jungle, alice, oz, pan, dracula];
/** Where the books begin. */
export const FIRST_BOOK = WORLDS.indexOf(kabuli);
