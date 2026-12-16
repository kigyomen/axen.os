import type { LucideIcon } from "lucide-react";
import { LayoutDashboard, Lightbulb, ListChecks, Wallet, Target, Sparkles } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const navItems: NavItem[] = [
  { href: "/", label: "ホーム", icon: LayoutDashboard },
  { href: "/ideas", label: "アイデア", icon: Lightbulb },
  { href: "/tasks", label: "タスク", icon: ListChecks },
  { href: "/finance", label: "お金", icon: Wallet },
  { href: "/goals", label: "目標", icon: Target },
  { href: "/coach", label: "コーチ", icon: Sparkles },
];
