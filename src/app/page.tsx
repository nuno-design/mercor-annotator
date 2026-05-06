import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset } from "@/components/ui/sidebar";

import { BaselineLayout } from "./_layouts/baseline";
import { HorizontalLayout } from "./_layouts/horizontal";
import { HorizontalGroupedLayout } from "./_layouts/horizontal-grouped";
import { IdeLayout } from "./_layouts/ide";
import { layoutOptions, type LayoutKey } from "./_layouts/layout-keys";
import { OutlineLayout } from "./_layouts/outline";
import { OutlineGroupedLayout } from "./_layouts/outline-grouped";
import { BreadcrumbBar } from "./_layouts/shell";
import { SplitLayout } from "./_layouts/split";
import { WizardLayout } from "./_layouts/wizard";

const layouts: Record<LayoutKey, React.ComponentType> = {
  baseline: BaselineLayout,
  outline: OutlineLayout,
  "outline-grouped": OutlineGroupedLayout,
  horizontal: HorizontalLayout,
  "horizontal-grouped": HorizontalGroupedLayout,
  split: SplitLayout,
  ide: IdeLayout,
  wizard: WizardLayout,
};

const validKeys = new Set<string>(layoutOptions.map((o) => o.key));

export default async function AnnotatorPage({
  searchParams,
}: {
  searchParams: Promise<{ layout?: string }>;
}) {
  const { layout } = await searchParams;
  const key: LayoutKey =
    layout && validKeys.has(layout) ? (layout as LayoutKey) : "baseline";
  const Variant = layouts[key];

  return (
    <>
      <AppSidebar />
      <SidebarInset className="flex flex-col overflow-hidden shadow-none">
        <BreadcrumbBar layout={key} />
        <Variant />
      </SidebarInset>
    </>
  );
}
