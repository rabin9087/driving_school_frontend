import { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Settings, ArrowLeft, Store, Users, Info } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ServiceManager } from '@/components/salon-settings/ServiceManager';
import { SlotManager } from '@/components/salon-settings/SlotManager';
import { StaffManager } from '@/components/salon-settings/StaffManager';
import { SalonInfoManager } from '@/components/salon-settings/SalonInfoManager';
import { useAuth } from '@/lib/auth-context';
import { useSalon } from '@/hooks/useSalons';
import { Navigate, Link } from 'react-router-dom';

export default function SalonSettings() {
  const { isAuthenticated, loading: authLoading, salonMemberships, isSalonAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('services');

  // Get the first salon admin membership
  const adminMembership = salonMemberships.find(m => m.role === 'salon_admin');
  const salonId = adminMembership?.salonId;

  const { data: salon, isLoading: salonLoading } = useSalon(salonId || '');

  if (authLoading || salonLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  if (!adminMembership || !salonId) {
    return (
      <Layout>
        <div className="min-h-screen py-20 md:py-24 px-4">
          <div className="container mx-auto max-w-2xl text-center">
            <Settings className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h1 className="font-display text-2xl md:text-3xl font-bold mb-4">Admin Access Required</h1>
            <p className="text-muted-foreground mb-6">
              You need to be a salon admin to access settings. Register a salon or contact your admin.
            </p>
            <Button className="gradient-rose" asChild>
              <Link to="/register-salon">Register Your Salon</Link>
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen py-20 md:py-24 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
              <Button variant="ghost" size="icon" asChild>
                <Link to="/dashboard">
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
              <div className="flex-1 min-w-0">
                <h1 className="font-display text-xl md:text-2xl font-bold flex items-center gap-2 truncate">
                  <Store className="h-5 w-5 flex-shrink-0" />
                  <span className="truncate">{salon?.name || 'Salon'}</span>
                </h1>
                <p className="text-muted-foreground text-sm">
                  Manage services, slots, and staff
                </p>
              </div>
            </div>

            {/* Tabs - Scrollable on Mobile */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-6 w-full grid grid-cols-4">
                <TabsTrigger value="info" className="text-xs sm:text-sm">
                  <Info className="h-4 w-4 sm:mr-1" />
                  <span className="hidden sm:inline">Info</span>
                </TabsTrigger>
                <TabsTrigger value="services" className="text-xs sm:text-sm">Services</TabsTrigger>
                <TabsTrigger value="slots" className="text-xs sm:text-sm">Slots</TabsTrigger>
                <TabsTrigger value="staff" className="text-xs sm:text-sm">Staff</TabsTrigger>
              </TabsList>

              <TabsContent value="info">
                <SalonInfoManager salonId={salonId} />
              </TabsContent>

              <TabsContent value="services">
                <ServiceManager salonId={salonId} />
              </TabsContent>

              <TabsContent value="slots">
                <SlotManager salonId={salonId} />
              </TabsContent>

              <TabsContent value="staff">
                <StaffManager salonId={salonId} />
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
