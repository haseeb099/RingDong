import { WhiteLabelPage, whiteLabelPageSeo } from "@/marketing/pages/WhiteLabelPage";
import { localeFrom, type LocaleParams } from "@/marketing/route-params";
import { pageMetadata } from "@/marketing/seo/page-seo";

// The self-hosted support links on this page are read from the process environment on each request.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: LocaleParams) {
  return pageMetadata(whiteLabelPageSeo(await localeFrom(params)));
}

export default async function Page({ params }: LocaleParams) {
  return <WhiteLabelPage locale={await localeFrom(params)} />;
}
