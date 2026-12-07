import { en } from "./en";
import { ar } from "./ar";

export const messages = { en, ar };
export type ReplyError = keyof typeof en.errors;
