import { redirect } from "next/navigation";

type LegacyAdminSubpageProps = {
  params: Promise<{ path: string[] }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LegacyAdminSubpage({
  params,
  searchParams
}: LegacyAdminSubpageProps) {
  const { path } = await params;
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries((await searchParams) ?? {})) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined) query.append(key, item);
    }
  }

  const destination = `/quest/admin/${path.join("/")}`;
  redirect(query.size ? `${destination}?${query.toString()}` : destination);
}
