import { redirect } from "next/navigation";

type LegacyAdminPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LegacyAdminPage({ searchParams }: LegacyAdminPageProps) {
  redirect(buildAdminRedirectHref([], (await searchParams) ?? {}));
}

function buildAdminRedirectHref(
  path: string[],
  params: Record<string, string | string[] | undefined>
) {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined) query.append(key, item);
    }
  }

  const destination = `/quest/admin${path.length ? `/${path.join("/")}` : ""}`;
  return query.size ? `${destination}?${query.toString()}` : destination;
}
