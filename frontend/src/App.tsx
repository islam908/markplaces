import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { UsersProvider } from "@/contexts/UsersContext";
import { ProductsProvider } from "@/contexts/ProductsContext";
import { DeletionLogsProvider } from "@/contexts/DeletionLogsContext";
import { ComplaintsProvider } from "@/contexts/ComplaintsContext";
import { NotificationsProvider } from "@/contexts/NotificationsContext";
import { PlatformSettingsProvider } from "@/contexts/PlatformSettingsContext";
import { ChatsProvider } from "@/contexts/ChatsContext";
import { ScrollToTop } from "@/components/ScrollToTop";
import ErrorBoundary from "@/components/ErrorBoundary";
import RouteErrorBoundary from "@/components/RouteErrorBoundary";
import PageLoader from "@/components/PageLoader";

// ─── Lazy-loaded pages (code splitting) ─────────────────────
// Each page becomes its own JS chunk — only loaded when visited.
// If dynamic import fails (stale chunk / dev-server mismatch), retry once with full reload.
const lazyWithRetry = <T extends { default: React.ComponentType<any> }>(
  importer: () => Promise<T>,
  key: string,
) =>
  lazy(async () => {
    const storageKey = `lazy-retry-${key}`;
    const hasRetried = sessionStorage.getItem(storageKey) === '1';

    try {
      const mod = await importer();
      sessionStorage.removeItem(storageKey);
      return mod;
    } catch (error) {
      if (!hasRetried) {
        sessionStorage.setItem(storageKey, '1');
        window.location.reload();
      }
      throw error;
    }
  });

const Index = lazyWithRetry(() => import("./pages/Index"), "Index");
const Ads = lazyWithRetry(() => import("./pages/Ads"), "Ads");
const Login = lazyWithRetry(() => import("./pages/Login"), "Login");
const ProductDetails = lazyWithRetry(() => import("./pages/ProductDetails"), "ProductDetails");
const AddProduct = lazyWithRetry(() => import("./pages/AddProduct"), "AddProduct");
const Profile = lazyWithRetry(() => import("./pages/Profile"), "Profile");
const Admin = lazyWithRetry(() => import("./pages/Admin"), "Admin");
const Inbox = lazyWithRetry(() => import("./pages/Inbox"), "Inbox");
const Support = lazyWithRetry(() => import("./pages/Support"), "Support");
const About = lazyWithRetry(() => import("./pages/About"), "About");
const EditProfile = lazyWithRetry(() => import("./pages/EditProfile"), "EditProfile");
const SellerProfile = lazyWithRetry(() => import("./pages/SellerProfile"), "SellerProfile");
const Notifications = lazyWithRetry(() => import("./pages/Notifications"), "Notifications");
const NotFound = lazyWithRetry(() => import("./pages/NotFound"), "NotFound");

// ─── QueryClient with smart caching defaults ───────────────
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60 * 1000,       // data considered fresh for 2 min
      gcTime: 10 * 60 * 1000,          // cache kept for 10 min
      retry: 1,                         // retry once on failure
      refetchOnWindowFocus: false,      // no refetch on tab switch
      refetchOnReconnect: true,         // refresh when coming back online
    },
  },
});

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <PlatformSettingsProvider>
            <UsersProvider>
              <ProductsProvider>
                <DeletionLogsProvider>
                  <ComplaintsProvider>
                    <ChatsProvider>
                      <NotificationsProvider>
                        <TooltipProvider>
                          <Toaster />
                          <Sonner />
                          <ScrollToTop />
                          <Suspense fallback={<PageLoader />}>
                            <RouteErrorBoundary>
                              <Routes>
                                <Route path="/" element={<Index />} />
                                <Route path="/ads" element={<Ads />} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/product/:id" element={<ProductDetails />} />
                                <Route path="/add-product" element={<AddProduct />} />
                                <Route path="/profile" element={<Profile />} />
                                <Route path="/profile/edit" element={<EditProfile />} />
                                <Route path="/seller/:id" element={<SellerProfile />} />
                                <Route path="/notifications" element={<Notifications />} />
                                <Route path="/admin" element={<Admin />} />
                                <Route path="/inbox" element={<Inbox />} />
                                <Route path="/support" element={<Support />} />
                                <Route path="/about" element={<About />} />
                                <Route path="*" element={<NotFound />} />
                              </Routes>
                            </RouteErrorBoundary>
                          </Suspense>
                        </TooltipProvider>
                      </NotificationsProvider>
                    </ChatsProvider>
                  </ComplaintsProvider>
                </DeletionLogsProvider>
              </ProductsProvider>
            </UsersProvider>
          </PlatformSettingsProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
