import { Blocks, Cable, CalendarClock, CircleDot, Cog, Construction, Database, DraftingCompass, Droplets, Fuel, Funnel, Gauge, HardHat, Settings, ShieldCheck, SlidersHorizontal, Truck, Waves, Wind, Wrench, Zap, type LucideIcon } from 'lucide-react';

export const ICONS: Record<string, LucideIcon> = {
  droplets: Droplets, compass: DraftingCompass, hardhat: HardHat, wrench: Wrench, wind: Wind, fuel: Fuel, cylinder: Database, gauge: Gauge, sliders: SlidersHorizontal, blocks: Blocks, cable: Cable,
  construction: Construction, waves: Waves, funnel: Funnel, cog: Settings, gear: Cog, seal: CircleDot, calendar: CalendarClock, shield: ShieldCheck, truck: Truck, power: Zap,
};
export const Icon = ({ name }: { name: string }) => { const C = ICONS[name] ?? Settings; return <C className="i" aria-hidden />; };

const SOCIAL: Record<string, React.ReactNode> = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  linkedin: <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" /><circle cx="4" cy="4" r="2" /></>,
  youtube: <><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3z" /></>,
  x: <path d="M4 4l16 16M20 4 4 20" />,
};
export const Social = ({ name }: { name: string }) => <svg className="i" viewBox="0 0 24 24" aria-hidden>{SOCIAL[name]}</svg>;
