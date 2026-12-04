import {
  BookOpen, Church, GraduationCap, Library, Radio, Smartphone,
  Globe2, HeartHandshake, BookHeart, Music, type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  BookOpen,
  Church,
  GraduationCap,
  Library,
  Radio,
  Smartphone,
  Globe2,
  HeartHandshake,
  BookHeart,
  Music,
};

export function CategoryIcon({ name, size = 21 }: { name: string; size?: number }) {
  const Icon = icons[name] ?? Globe2;
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />;
}
