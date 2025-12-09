import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { User, Dumbbell, UtensilsCrossed, TrendingUp, Activity, ShieldCheck, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const menuItems = [
  {
    title: "Profile",
    url: "/",
    icon: User,
  },
  {
    title: "Workouts",
    url: "/workouts",
    icon: Dumbbell,
  },
  {
    title: "Meal Plans",
    url: "/meals",
    icon: UtensilsCrossed,
  },
  {
    title: "Progress",
    url: "/progress",
    icon: TrendingUp,
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user } = useAuth();

  return (
    <Sidebar className="bg-primary border-primary">
      <SidebarHeader className="p-4">
        <Link href="/" data-testid="link-home">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent" aria-hidden="true">
              <Activity className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-accent">GetTonk</h1>
              <p className="text-xs text-white/60">by AmanFit</p>
            </div>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-accent/70 uppercase tracking-wider text-xs font-semibold">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const isActive = location === item.url || 
                  (item.url !== "/" && location.startsWith(item.url));
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={`text-white/80 hover:text-white hover:bg-white/10 ${isActive ? 'bg-accent text-primary font-bold hover:bg-accent hover:text-primary' : ''}`}
                      data-testid={`link-nav-${item.title.toLowerCase().replace(' ', '-')}`}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <Link href={item.url}>
                        <item.icon className="h-5 w-5" aria-hidden="true" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {user?.role === "admin" && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-accent/70 uppercase tracking-wider text-xs font-semibold">Administration</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={location === "/admin"}
                    className={`text-white/80 hover:text-white hover:bg-white/10 ${location === "/admin" ? 'bg-accent text-primary font-bold hover:bg-accent hover:text-primary' : ''}`}
                    data-testid="link-nav-admin"
                    aria-current={location === "/admin" ? "page" : undefined}
                  >
                    <Link href="/admin">
                      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                      <span>Admin Dashboard</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="p-4 space-y-4">
        {user && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-accent/10 border border-accent/30">
            <Avatar className="h-9 w-9 border-2 border-accent">
              <AvatarImage src={user.profileImageUrl || undefined} />
              <AvatarFallback className="bg-accent text-primary font-bold">
                {(user.firstName?.[0] || "") + (user.lastName?.[0] || "") || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold text-accent truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-white/70 truncate">{user.email}</p>
            </div>
          </div>
        )}
        <Button
          variant="outline"
          className="w-full border-white/30 text-white hover:bg-white/10 hover:text-white"
          asChild
          data-testid="button-logout"
        >
          <a href="/api/logout">
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </a>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
