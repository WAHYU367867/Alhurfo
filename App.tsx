import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";

// Layouts
import AdminLayout from "./components/AdminLayout";
import UserLayout from "./components/UserLayout";
import SecureAdminLayout from "./components/SecureAdminLayout";

// Public pages
import Home from "./pages/Home";

// User pages
import Dashboard from "./pages/Dashboard";
import Services from "./pages/Services";
import Orders from "./pages/Orders";
import NewOrder from "./pages/NewOrder";
import Wallet from "./pages/Wallet";

// Admin pages (accessible via /admin for logged-in admins)
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminServices from "./pages/admin/AdminServices";
import AdminDeposits from "./pages/admin/AdminDeposits";
import AdminPaymentMethods from "./pages/admin/AdminPaymentMethods";

// Wrap user pages with UserLayout
function UserPage({ component: Component }: { component: React.ComponentType }) {
  return (
    <UserLayout>
      <Component />
    </UserLayout>
  );
}

// Wrap admin pages with AdminLayout (standard /admin)
function AdminPage({ component: Component }: { component: React.ComponentType }) {
  return (
    <AdminLayout>
      <Component />
    </AdminLayout>
  );
}

// Wrap admin pages with SecureAdminLayout (/secure-admin — PIN protected + isolated)
function SecureAdminPage({ component: Component }: { component: React.ComponentType }) {
  return (
    <SecureAdminLayout>
      <Component />
    </SecureAdminLayout>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public landing page */}
      <Route path="/" component={Home} />

      {/* User Panel Routes — wrapped in UserLayout */}
      <Route path="/dashboard">
        {() => <UserPage component={Dashboard} />}
      </Route>
      <Route path="/services">
        {() => <UserPage component={Services} />}
      </Route>
      <Route path="/orders/new">
        {() => <UserPage component={NewOrder} />}
      </Route>
      <Route path="/orders">
        {() => <UserPage component={Orders} />}
      </Route>
      <Route path="/wallet">
        {() => <UserPage component={Wallet} />}
      </Route>

      {/* Standard Admin Panel Routes (/admin) — for quick access */}
      <Route path="/admin">
        {() => <AdminPage component={AdminDashboard} />}
      </Route>
      <Route path="/admin/users">
        {() => <AdminPage component={AdminUsers} />}
      </Route>
      <Route path="/admin/orders">
        {() => <AdminPage component={AdminOrders} />}
      </Route>
      <Route path="/admin/services">
        {() => <AdminPage component={AdminServices} />}
      </Route>
      <Route path="/admin/deposits">
        {() => <AdminPage component={AdminDeposits} />}
      </Route>
      <Route path="/admin/payment-methods">
        {() => <AdminPage component={AdminPaymentMethods} />}
      </Route>

      {/* ── Secure Admin Panel (/secure-admin) ── PIN-protected, isolated, no links from public UI */}
      <Route path="/secure-admin">
        {() => <SecureAdminPage component={AdminDashboard} />}
      </Route>
      <Route path="/secure-admin/users">
        {() => <SecureAdminPage component={AdminUsers} />}
      </Route>
      <Route path="/secure-admin/orders">
        {() => <SecureAdminPage component={AdminOrders} />}
      </Route>
      <Route path="/secure-admin/services">
        {() => <SecureAdminPage component={AdminServices} />}
      </Route>
      <Route path="/secure-admin/deposits">
        {() => <SecureAdminPage component={AdminDeposits} />}
      </Route>
      <Route path="/secure-admin/payment-methods">
        {() => <SecureAdminPage component={AdminPaymentMethods} />}
      </Route>

      {/* 404 */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <LanguageProvider>
          <TooltipProvider>
            <Toaster richColors position="top-center" />
            <Router />
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
