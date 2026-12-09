import type { Locale } from "../config";
import { tr, type Messages } from "./tr";
import { en } from "./en";
import { de } from "./de";

export type { Messages };

export const MESSAGES: Record<Locale, Messages> = { tr, en, de };
