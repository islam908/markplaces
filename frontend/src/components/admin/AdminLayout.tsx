import { ReactNode, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import * as VisuallyHidden from '@radix-ui/react-visually-hidden';
import { DialogTitle } from '@radix-ui/react-dialog';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Menu, LogOut } from 'lucide-react';

type AdminLayoutItem = {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

interface AdminLayoutProps {
  title: string;
  username: string;
  avatar: string;
  items: AdminLayoutItem[];
  activeItemId: string;
  onSelectItem: (id: string) => void;
  onLogout: () => void;
  children: ReactNode;
}

const SidebarContent = ({
  items,
  activeItemId,
  onSelectItem,
  onLogout,
}: {
  items: AdminLayoutItem[];
  activeItemId: string;
  onSelectItem: (id: string) => void;
  onLogout: () => void;
}) => {
  return (
    <div className="flex flex-col h-full">
      {/* Header - Fixed */}
      <div className="shrink-0 p-4 border-b border-border">
        <Link to="/" className="text-2xl font-bold text-primary font-bold">
          Marktplace
        </Link>
        <p className="text-xs text-muted-foreground mt-1">لوحة التحكم</p>
      </div>

      {/* Menu - Scrollable */}
      <div className="flex-1 min-h-0 overflow-y-auto p-2">
        <p className="px-2 py-2 text-xs font-medium text-muted-foreground">القائمة الرئيسية</p>
        <nav className="space-y-1 pb-4">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item.id)}
              className={cn(
                'w-full flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted/60',
                activeItemId === item.id && 'bg-primary/10 text-primary'
              )}
            >
              <item.icon className="h-4 w-4" />
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Footer - Fixed with safe area */}
      <div className="shrink-0 p-2 border-t border-border safe-area-bottom">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive transition-colors hover:bg-muted/60"
        >
          <LogOut className="h-4 w-4" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );
};

const AdminLayout = ({
  title,
  username,
  avatar,
  items,
  activeItemId,
  onSelectItem,
  onLogout,
  children,
}: AdminLayoutProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Reset viewport state on mount to ensure consistent layout
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.style.zoom = '';
  }, []);

  const currentTitle = useMemo(() => {
    return title || items.find((i) => i.id === activeItemId)?.label || '';
  }, [title, items, activeItemId]);

  return (
    <div className="min-h-screen w-full max-w-full flex overflow-x-hidden" dir="rtl">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:flex-col w-64 shrink-0 border-l border-border bg-card h-screen sticky top-0">
        <SidebarContent
          items={items}
          activeItemId={activeItemId}
          onSelectItem={onSelectItem}
          onLogout={onLogout}
        />
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 overflow-x-hidden overflow-y-auto">
        <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Mobile menu */}
              <div className="md:hidden">
                <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="فتح القائمة">
                      <Menu className="h-5 w-5" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-80 p-0 flex flex-col h-full" aria-describedby={undefined}>
                    <VisuallyHidden.Root><DialogTitle>القائمة</DialogTitle></VisuallyHidden.Root>
                    <SidebarContent
                      items={items}
                      activeItemId={activeItemId}
                      onSelectItem={(id) => {
                        onSelectItem(id);
                        setMobileOpen(false);
                      }}
                      onLogout={() => {
                        setMobileOpen(false);
                        onLogout();
                      }}
                    />
                  </SheetContent>
                </Sheet>
              </div>

              <h1 className="text-xl font-bold">{currentTitle}</h1>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">{username}</span>
              <Avatar className="h-8 w-8">
                <AvatarImage src={avatar} alt={username} />
                <AvatarFallback>{username.slice(0, 2)}</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        <div className="p-4 md:p-6 space-y-6 overflow-x-hidden">{children}</div>
      </main>
    </div>
  );
};

export default AdminLayout;
