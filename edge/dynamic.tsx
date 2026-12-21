import { lazy, type ComponentType } from "react";

export default function dynamic<Props extends object>(load: () => Promise<ComponentType<Props>>) {
  return lazy(async () => ({ default: await load() }));
}
