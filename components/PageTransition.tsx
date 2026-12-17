"use client";
import { usePathname } from "next/navigation";
import TransitionLayer from "./TransitionLayer";

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // The admin dashboard has its own layout — skip the site-wide reveal animation.
  if (pathname.startsWith("/admin")) {
    return <>{children}</>;
  }

  const direction = pathname === "/" ? "top" : "bottom";

  return (
    <>
      <TransitionLayer key={pathname + direction} direction={direction} />
      {children}
    </>
  );
}
