import {
  LayoutGrid, Users, FolderKanban, CalendarClock, AreaChart,
  Sun, Moon, LogOut, Search, Download, ChevronDown, ArrowRight, ArrowUpRight,
  TrendingUp, X, TriangleAlert, CircleCheck, Clock, Inbox, Filter, Mail,
  Sparkles, Layers, Target, Circle, type LucideIcon,
} from 'lucide-react';

// Concrete object (not a Record index signature) so static member access like
// `Icons.Sun` resolves to `LucideIcon` rather than `LucideIcon | undefined`.
export const Icons = {
  LayoutGrid,
  Users,
  FolderKanban,
  CalendarClock,
  ChartArea: AreaChart,
  Sun,
  Moon,
  LogOut,
  Search,
  Download,
  ChevronDown,
  ArrowRight,
  ArrowUpRight,
  TrendingUp,
  X,
  TriangleAlert,
  CircleCheck,
  Clock,
  Inbox,
  Filter,
  Mail,
  Sparkles,
  Layers,
  Target,
  Dot: Circle,
} satisfies Record<string, LucideIcon>;

// Safe dynamic lookup by design-name string (returns undefined if unknown).
export function getIcon(name: string): LucideIcon | undefined {
  return (Icons as Record<string, LucideIcon>)[name];
}

export type { LucideIcon };
