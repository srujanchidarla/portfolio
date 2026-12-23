import {
  Anchor, ArrowDownToLine, Beer, Binoculars, Bird, Camera, Castle, Church, Compass, Crosshair, Dog, Dumbbell,
  Fish, Flame, Footprints, Gem, Guitar, HeartPulse, Helicopter, House, Landmark, Languages, Map, MicVocal,
  Mountain, MountainSnow, Pickaxe, Plane, Rocket, Route, Shell, Ship, Snowflake, Sparkles, Sunrise, Tent,
  TreePalm, Trees, Waves, Wind,
  type LucideIcon,
} from "lucide-react";
import type { BucketIcon } from "@/lib/bucket-list";

const ICONS: Record<BucketIcon, LucideIcon> = {
  Anchor, ArrowDownToLine, Beer, Binoculars, Bird, Camera, Castle, Church, Compass, Crosshair, Dog, Dumbbell,
  Fish, Flame, Footprints, Gem, Guitar, HeartPulse, Helicopter, House, Landmark, Languages, Map, MicVocal,
  Mountain, MountainSnow, Pickaxe, Plane, Rocket, Route, Shell, Ship, Snowflake, Sparkles, Sunrise, Tent,
  TreePalm, Trees, Waves, Wind,
};

export function BucketIconView({ name, size = 18, className }: { name: BucketIcon; size?: number; className?: string }) {
  const Icon = ICONS[name];
  return <Icon size={size} aria-hidden="true" className={className} />;
}
