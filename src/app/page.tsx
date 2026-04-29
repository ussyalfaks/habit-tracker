"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SplashScreen } from "@/components/shared/SplashScreen";
import { currentSession } from "@/lib/auth";

const SPLASH_MIN_MS = 900; // within the 800ms-2000ms target.

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const session = currentSession();
      if (session) {
        router.replace("/dashboard");
      } else {
        router.replace("/login");
      }
    }, SPLASH_MIN_MS);

    return () => window.clearTimeout(timer);
  }, [router]);

  return <SplashScreen />;
}
