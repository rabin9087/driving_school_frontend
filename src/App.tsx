import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "@/store";
import { AuthProvider } from "@/lib/auth-context";
import Index from "./pages/Index";
import Salons from "./pages/Salons";
import SalonDetail from "./pages/SalonDetail";
import About from "./pages/About";
import Auth from "./pages/Auth";
import Bookings from "./pages/Bookings";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import RegisterSalon from "./pages/RegisterSalon";
import SalonSettings from "./pages/SalonSettings";
import ScanQR from "./pages/ScanQR";
import Profile from "./pages/Profile";
import Help from "./pages/Help";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/salons" element={<Salons />} />
              <Route path="/salons/:salonId" element={<SalonDetail />} />
              <Route path="/salons/name/:slug" element={<SalonDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/bookings" element={<Bookings />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/register-salon" element={<RegisterSalon />} />
              <Route path="/salon-settings" element={<SalonSettings />} />
              <Route path="/scan" element={<ScanQR />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/help" element={<Help />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </Provider>
);

export default App;
