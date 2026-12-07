import { cookies } from "next/headers";
import { languageCookie, readLanguage } from "./language";

export async function getRequestLanguage() {
  return readLanguage((await cookies()).get(languageCookie)?.value);
}
