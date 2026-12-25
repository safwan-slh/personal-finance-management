import {
  Banknote,
  BookOpen,
  Briefcase,
  Car,
  Coffee,
  Coins,
  CreditCard,
  Dumbbell,
  Film,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  MoreHorizontal,
  PawPrint,
  PiggyBank,
  Plane,
  PlusCircle,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Tag,
  TrendingUp,
  Utensils,
  Wallet,
  Wrench,
  Zap,
} from "lucide-react";

export interface FinanceIconProps {
  name?: string | null;
  className?: string;
}

export function FinanceIcon({ name, className }: FinanceIconProps) {
  const props = { className, "aria-hidden": true as const };

  switch (name) {
    case "wallet":
      return <Wallet {...props} />;
    case "banknote":
      return <Banknote {...props} />;
    case "landmark":
      return <Landmark {...props} />;
    case "smartphone":
      return <Smartphone {...props} />;
    case "credit-card":
      return <CreditCard {...props} />;
    case "piggy-bank":
      return <PiggyBank {...props} />;
    case "coins":
      return <Coins {...props} />;
    case "briefcase":
      return <Briefcase {...props} />;
    case "gift":
      return <Gift {...props} />;
    case "sparkles":
      return <Sparkles {...props} />;
    case "store":
      return <Store {...props} />;
    case "trending-up":
      return <TrendingUp {...props} />;
    case "plus-circle":
      return <PlusCircle {...props} />;
    case "utensils":
      return <Utensils {...props} />;
    case "coffee":
      return <Coffee {...props} />;
    case "car":
      return <Car {...props} />;
    case "home":
      return <Home {...props} />;
    case "zap":
      return <Zap {...props} />;
    case "shopping-bag":
      return <ShoppingBag {...props} />;
    case "heart-pulse":
      return <HeartPulse {...props} />;
    case "graduation-cap":
      return <GraduationCap {...props} />;
    case "film":
      return <Film {...props} />;
    case "shield-check":
      return <ShieldCheck {...props} />;
    case "plane":
      return <Plane {...props} />;
    case "gamepad-2":
      return <Gamepad2 {...props} />;
    case "book-open":
      return <BookOpen {...props} />;
    case "dumbbell":
      return <Dumbbell {...props} />;
    case "paw-print":
      return <PawPrint {...props} />;
    case "wrench":
      return <Wrench {...props} />;
    case "more-horizontal":
      return <MoreHorizontal {...props} />;
    case "tag":
      return <Tag {...props} />;
    default:
      return <Wallet {...props} />;
  }
}
