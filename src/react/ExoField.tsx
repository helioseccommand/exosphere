import { useEffect } from "react";

import { mountField } from "../core/field";

export function ExoField() {
  useEffect(() => mountField(document.documentElement), []);
  return null;
}
