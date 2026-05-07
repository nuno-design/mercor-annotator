import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset } from "@/components/ui/sidebar";

import { AnimatedShell } from "./_layouts/animated-shell";
import { layoutOptions, type LayoutKey } from "./_layouts/layout-keys";
import { BreadcrumbBar } from "./_layouts/shell";

const validKeys = new Set<string>(layoutOptions.map((o) => o.key));

export default async function AnnotatorPage({
  searchParams,
}: {
  searchParams: Promise<{ layout?: string }>;
}) {
  const { layout } = await searchParams;
  const key: LayoutKey =
    layout && validKeys.has(layout) ? (layout as LayoutKey) : "baseline";

  return (
    <>
      <AppSidebar />
      <SidebarInset className="flex flex-col overflow-hidden shadow-none">
        <BreadcrumbBar layout={key} />
        <AnimatedShell layoutKey={key} />
      </SidebarInset>
    </>
  );
}
