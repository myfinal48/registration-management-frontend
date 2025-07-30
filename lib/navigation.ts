import { type UserRole, UserRoles } from "@/types"
import {
  LayoutDashboard,
  Users,
  Calendar,
  BarChart3,
  Settings,
  FileText,
  Receipt,
  MessageCircle,
  Shield,
} from "lucide-react"

export interface NavigationItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
  roles: UserRole[]
}

export const navigationConfig: NavigationItem[] = [
  // Dashboard (all roles)
  {
    title: "Tableau de bord",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: [UserRoles.ADMIN, UserRoles.CANDIDATE, UserRoles.AGENT, UserRoles.FINANCIAL],
  },
  // Admin
  {
    title: "Filières",
    href: "/dashboard/programs",
    icon: FileText,
    roles: [UserRoles.ADMIN],
  },
  {
    title: "Sessions",
    href: "/dashboard/sessions",
    icon: Calendar,
    roles: [UserRoles.ADMIN],
  },
  {
    title: "Gestion des Candidatures",
    href: "/dashboard/applications",
    icon: Calendar,
    roles: [UserRoles.ADMIN],
  },
  {
    title: "Détail Candidature",
    href: "/dashboard/application-detail",
    icon: Calendar,
    roles: [UserRoles.ADMIN],
  },
   {
    title: "Gestion des Agents",
    href: "/dashboard/agents",
    icon: Calendar,
    roles: [UserRoles.ADMIN],
  },
  {
    title: "Paiements",
    href: "/dashboard/payments",
    icon: Receipt,
    roles: [UserRoles.ADMIN],
  },
  {
    title: "Statistiques",
    href: "/dashboard/statistics",
    icon: BarChart3,
    roles: [UserRoles.ADMIN],
  },
  {
    title: "Utilisateurs",
    href: "/dashboard/users",
    icon: Users,
    roles: [UserRoles.ADMIN],
  },
  {
    title: "Audit",
    href: "/dashboard/audit",
    icon: Shield,
    roles: [UserRoles.ADMIN],
  },
  // Candidate
  {
    title: "Inscription",
    href: "/dashboard/registration",
    icon: FileText,
    roles: [UserRoles.CANDIDATE],
  },
  {
    title: "Paiements",
    href: "/dashboard/payments",
    icon: Receipt,
    roles: [UserRoles.CANDIDATE],
  },
  {
    title: "Notifications",
    href: "/dashboard/notifications",
    icon: MessageCircle,
    roles: [UserRoles.CANDIDATE],
  },

  // Agent

  {
    title: "Dossiers validés",
    href: "/dashboard/validated",
    icon: BarChart3,
    roles: [UserRoles.AGENT],
  },
  {
    title: "Commentaires",
    href: "/dashboard/comments",
    icon: MessageCircle,
    roles: [UserRoles.AGENT],
  },
  // Financial
  {
    title: "Paiements",
    href: "/dashboard/payments",
    icon: Receipt,
    roles: [UserRoles.FINANCIAL],
  },
  {
    title: "Transactions en attente",
    href: "/dashboard/pending-transactions",
    icon: BarChart3,
    roles: [UserRoles.FINANCIAL],
  },
  {
    title: "Sessions",
    href: "/dashboard/sessions",
    icon: Calendar,
    roles: [UserRoles.FINANCIAL],
  },

  // Settings (all roles)
  {
    title: "Paramètres",
    href: "/dashboard/settings",
    icon: Settings,
    roles: [UserRoles.ADMIN, UserRoles.CANDIDATE, UserRoles.AGENT, UserRoles.FINANCIAL],
  },
]

export function getNavigationForRole(role: UserRole): NavigationItem[] {
  return navigationConfig.filter((item) => item.roles.includes(role))
}

