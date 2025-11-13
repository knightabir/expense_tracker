"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";
import { LogOutIcon } from "lucide-react";


export default function DashboardLayout({ children, userName }) {
    const router = useRouter();
    const pathname = usePathname();


    const handleLogout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("userId")
        localStorage.removeItem("userName")
        router.push("/login")
    }

    const navItems = [
        { href: '/dashboard', label: 'Dashboard' },
        { href: '/transactions', label: 'Transactions' },
        { href: '/investments', label: 'Investments' },
        { href: '/analytics', label: 'Analytics' },
        { href: '/settings', label: 'Settings' },
    ]

    return(
   <div className="min-h-screen bg-background">
      <nav className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="text-xl font-bold text-primary">
            Financial Dashboard
          </Link>

          <div className="flex items-center gap-8">
            <div className="flex gap-6">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm transition-colors ${
                    pathname === item.href
                      ? "text-primary font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-3 pl-6 border-l border-border">
              <ThemeToggle />
              <span className="text-sm text-muted-foreground">{userName}</span>
              <button
                onClick={handleLogout}
                className="flex items-center px-3 py-1 text-sm bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
              >
                <LogOutIcon className="mr-2 w-4 h-4"/>
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">{children}</main>
    </div>
    )
}