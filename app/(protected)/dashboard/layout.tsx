import type React from "react"
import { getAuthenticatedUser } from "@/lib/serverAuth"
import { UserRoles } from "@/types"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar, Navbar } from "@/components/layout"

export default async function DashboardLayout({children, admin, candidate, agent, financial}: Readonly<{
    children: React.ReactNode
    admin: React.ReactNode
    candidate: React.ReactNode
    agent: React.ReactNode
    financial: React.ReactNode
}>) {
    const { session } = await getAuthenticatedUser({
        allowedRoles: [UserRoles.ADMIN, UserRoles.CANDIDATE, UserRoles.AGENT, UserRoles.FINANCIAL],
        authRedirect: "/login",
        authzRedirect: "/unauthorized",
    })

    // Render role-specific content using slots
    const renderRoleContent = () => {
        switch (session?.user?.role) {
            case UserRoles.ADMIN:
                return admin
            case UserRoles.CANDIDATE:
                return candidate
            case UserRoles.AGENT:
                return agent
            case UserRoles.FINANCIAL:
                return financial
            default:
                return children
        }
    }

    return (
        <SidebarProvider>
            <AppSidebar session={session} />
            <SidebarInset>
                <Navbar session={session} />
                <main className="flex-1 space-y-4 p-4 md:p-8">{renderRoleContent()}</main>
            </SidebarInset>
        </SidebarProvider>
    )
}