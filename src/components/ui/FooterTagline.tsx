import { getMessages } from "@/i18n/server";

/** Alt bilgideki "Birlikte öğreniyoruz." cümlesini geçerli dilde yazar. */
export async function FooterTagline() {
  const { m } = await getMessages();
  return <>{m.common.footerTagline}</>;
}
