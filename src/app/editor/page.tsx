import { Suspense } from "react";

import { SidebarInset } from "@/components/ui/sidebar";

import { EditorShell } from "./_components/editor-shell";
import { EditorSidebar } from "./_components/editor-sidebar";

export default function EditorPage() {
  return (
    <Suspense fallback={null}>
      <EditorSidebar />
      <SidebarInset className="flex flex-col overflow-hidden shadow-none">
        <EditorShell />
      </SidebarInset>
    </Suspense>
  );
}
