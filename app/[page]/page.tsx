import Studio from "../studio";
export function generateStaticParams() {
  return [
    "services",
    "gallery",
    "studio",
    "menu",
    "faq",
    "contact",
    ...(process.env.NEXT_PUBLIC_BROCHURE === "1" ? [] : ["appointment"]),
  ].map((page) => ({ page }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  return {
    title: (await params).page.toUpperCase() + " | Nayela Beauty Studio",
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  return <Studio page={(await params).page} />;
}
