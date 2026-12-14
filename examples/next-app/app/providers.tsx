"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ResolvenaProvider } from "@resolvena/react";

export function Providers({ children }: { children: ReactNode }) {
  // The account pages have the support button in their own header, so our
  // bubble stays off there. Changing the prop moves the messenger that is
  // already on the page; it is not reloaded, and a conversation stays open.
  const inAccount = usePathname().startsWith("/account");
  return (
    <ResolvenaProvider
      workspaceKey={process.env.NEXT_PUBLIC_RESOLVENA_KEY ?? "d24_pk_replace_me"}
      {...(process.env.NEXT_PUBLIC_RESOLVENA_ORIGIN
        ? { origin: process.env.NEXT_PUBLIC_RESOLVENA_ORIGIN }
        : {})}
      locale="fa"
      launcher={!inAccount}
    >
      {children}
    </ResolvenaProvider>
  );
}
