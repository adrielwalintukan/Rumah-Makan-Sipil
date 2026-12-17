"use client";

import * as React from "react";
import { MotionConfig, preloadFeatures } from "motion/react";

/**
 * Konfigurasi animasi global (design-system §8): `reducedMotion="user"` mematikan animasi
 * transform/layout bila pengguna memilih *reduce motion*, opacity tetap. Fitur layout & drag
 * dimuat setelah halaman tampil agar animasi pertama tidak terlewat.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    void preloadFeatures();
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
