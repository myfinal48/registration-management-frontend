
import type React from "react"
import { getAuthenticatedUser } from "@/lib/serverAuth"
import { UserRoles } from "@/types"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar, Navbar } from "@/components/layout"

export default async function PaymentLayout({children}: Readonly<{
    children: React.ReactNode
}>) {
    const { session } = await getAuthenticatedUser({
        allowedRoles: [UserRoles.ADMIN, UserRoles.CANDIDATE, UserRoles.AGENT, UserRoles.FINANCIAL],
        authRedirect: "/login",
        authzRedirect: "/unauthorized",
    })

    return (
        <SidebarProvider>
            <AppSidebar session={session} />
            <SidebarInset>
                <Navbar session={session} />
                <main className="flex-1 space-y-4 p-4 md:p-8">{children}</main>
            </SidebarInset>
        </SidebarProvider>
    )
}
