import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Users,
  Clock,
  TrendingUp,
  Loader2,
  QrCode,
  CheckCircle,
  XCircle,
  Settings,
  Camera,
  ChevronLeft,
  ChevronRight,
  Store,
  ChevronDown,
  CheckCircle2,
  UserMinus
} from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useBookings, useCompleteBooking, useBookingByQr } from '@/hooks/useBookings';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';
import { format, addDays, subDays, isToday } from 'date-fns';
import { Navigate, Link } from 'react-router-dom';
import { useSalon } from '@/hooks/useSalons';
import { QRCodeSVG } from 'qrcode.react';

function formatTimeToLocal(timeStr: string): string {
  if (!timeStr) return '';
  if (timeStr.includes('T') || timeStr.includes('Z')) {
    const date = new Date(timeStr);
    return date.toLocaleTimeString('en-US', {
      timeZone: 'UTC',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }
  const [hours, minutes] = timeStr.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });
}

const DOMAINURL = import.meta.env.VITE_DOMAIN_URL || 'http://localhost:8080';

export default function Dashboard() {
  const { isAuthenticated, loading: authLoading, salonMemberships, isSalonAdmin } = useAuth();

  // Salon Selection State
  const [selectedSalonId, setSelectedSalonId] = useState<string | null>(null);

  const [qrInput, setQrInput] = useState('');
  const [searchedQr, setSearchedQr] = useState('');
  const [showQrDialog, setShowQrDialog] = useState(false);
  const [showSalonQr, setShowSalonQr] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const [showCompleteConfirm, setShowCompleteConfirm] = useState(false);
  const [showNoShowConfirm, setShowNoShowConfirm] = useState(false);
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null);

  // Initialize selectedSalonId once memberships are loaded
  useEffect(() => {
    if (salonMemberships.length > 0 && !selectedSalonId) {
      setSelectedSalonId(salonMemberships[0].salonId);
    }
  }, [salonMemberships, selectedSalonId]);

  // Data Fetching based on selectedSalonId
  const { data: bookingsData, isLoading: bookingsLoading } = useBookings({
    salonId: selectedSalonId || undefined,
    date: format(selectedDate, 'yyyy-MM-dd'),
  });

  const { data: salon, isLoading: salonLoading } = useSalon(selectedSalonId || '');

  const salonURL = `${DOMAINURL}/salons/name/${salon?.slug}`;
  const { data: qrBooking, isLoading: qrLoading } = useBookingByQr(searchedQr);
  const completeMutation = useCompleteBooking();

  const dateBookings = bookingsData?.data || [];
  const currentMembership = salonMemberships.find(m => m.salonId === selectedSalonId);
  const isAdmin = isSalonAdmin(selectedSalonId || '');

  const handleQrSearch = () => {
    if (qrInput.trim()) {
      setSearchedQr(qrInput.trim());
      setShowQrDialog(true);
    }
  };

  const handleConfirmComplete = async (noShow: boolean = false) => {
    if (!pendingBookingId) return;
    try {
      await completeMutation.mutateAsync({ bookingId: pendingBookingId, markNoShow: noShow });
      toast.success(noShow ? 'Marked as no-show' : 'Booking completed');
      setShowCompleteConfirm(false);
      setShowNoShowConfirm(false);
      setShowQrDialog(false);
      setPendingBookingId(null);
    } catch {
      toast.error('Action failed');
    }
  };

  if (authLoading || (selectedSalonId && salonLoading)) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!isAuthenticated) return <Navigate to="/auth" replace />;

  if (salonMemberships.length === 0) {
    return (
      <Layout>
        <div className="min-h-screen py-24 px-4 text-center">
          <h1 className="text-3xl font-bold mb-4">No Salon Access</h1>
          <Button className="gradient-rose" asChild><Link to="/register-salon">Register Salon</Link></Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen py-20 md:py-24 px-4">
        <div className="container mx-auto max-w-6xl">

          {/* SALON SWITCHER SECTION */}
          <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {/* Icon remains constant */}
              <div className="bg-primary/10 p-2 rounded-lg">
                <Store className="h-6 w-6 text-primary" />
              </div>

              <div>
                {salonMemberships.length > 1 ? (
                  /* --- MULTIPLE SALONS: SHOW DROPDOWN --- */
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="group flex items-center gap-2 outline-none transition-colors cursor-pointer">
                        <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground group-hover:text-primary transition-colors">
                          {salon?.name || 'Select Salon'}
                        </h1>
                        <ChevronDown className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-transform group-data-[state=open]:rotate-180" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-64">
                      <DropdownMenuLabel className="text-xs text-muted-foreground uppercase">Your Salons</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {salonMemberships.map((membership) => (
                        <DropdownMenuItem
                          key={membership.salonId}
                          onClick={() => setSelectedSalonId(membership.salonId)}
                          className="flex flex-col items-start gap-1 p-3 cursor-pointer focus:bg-primary/5"
                        >
                          <span className="font-medium">{membership.salonName || 'Unnamed Salon'}</span>
                          <Badge variant="outline" className="text-[10px] uppercase">
                            {membership.role.replace('_', ' ')}
                          </Badge>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  /* --- SINGLE SALON: SHOW STATIC TEXT --- */
                  <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">
                    {salonMemberships[0]?.salonName || 'Salon Dashboard'}
                  </h1>
                )}

                {/* Common Subtext for both states */}
                <p className="text-muted-foreground text-sm mt-1">
                  Role: <span className="capitalize">{currentMembership?.role.replace('_', ' ')}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {isAdmin && (
                <Button variant="outline" size="sm" asChild>
                  <Link to="/salon-settings">
                    <Settings className="h-4 w-4 mr-1" /> Settings
                  </Link>
                </Button>
              )}
              <Button variant="outline" size="sm" asChild>
                <Link to="/scan"><Camera className="h-4 w-4 mr-1" /> Scan QR</Link>
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowSalonQr(true)}>
                <QrCode className="h-4 w-4 mr-1" /> QR Code
              </Button>
            </div>
          </div>

          <div className="grid gap-6">
            {/* QR Lookup */}
            <div className="flex gap-2 max-w-md">
              <Input
                placeholder="Search by QR Code..."
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleQrSearch()}
              />
              <Button onClick={handleQrSearch}>Lookup</Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {/* General Overview */}
              <StatCard title="Today's Count" value={dateBookings.length} icon={<Calendar className="text-primary" />} />

              {/* Status: Pending/Booked */}
              <StatCard title="Pending"  value={bookingsData?.data?.filter(({ status }) => status === "booked").length || 0} icon={<Clock className="text-blue-500" />} />

              {/* Status: Success/Completed */}
              <StatCard title="Completed" value={bookingsData?.data?.filter(({ status }) => status === "completed").length || 0} icon={<CheckCircle2 className="text-emerald-500" />} />

              {/* Status: Failed/Cancelled */}
              <StatCard title="Cancelled" value={bookingsData?.data?.filter(({ status }) => status === "cancelled").length || 0} icon={<XCircle className="text-red-500" />} />

              {/* Status: Warning/No Show */}
              <StatCard title="No Show" value={bookingsData?.data?.filter(({ status }) => status === "no_show").length || 0} icon={<UserMinus className="text-orange-500" />} />

              <StatCard title="Performance" value="95%"  icon={<TrendingUp className="text-amber-500" />} />
            </div>

            {/* Date Navigator */}
            <Card>
              <CardContent className="py-4 flex items-center justify-between">
                <Button variant="ghost" size="icon" onClick={() => setSelectedDate(d => subDays(d, 1))}>
                  <ChevronLeft />
                </Button>
                <div className="text-center">
                  <p className="font-bold">{isToday(selectedDate) ? 'Today' : format(selectedDate, 'EEEE')}</p>
                  <p className="text-sm text-muted-foreground">{format(selectedDate, 'MMMM d, yyyy')}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedDate(d => addDays(d, 1))}>
                  <ChevronRight />
                </Button>
              </CardContent>
            </Card>

            {/* Appointments List */}
            <Card>
              <CardHeader><CardTitle>Appointments</CardTitle></CardHeader>
              <CardContent>
                {bookingsLoading ? (
                  <div className="flex justify-center py-10"><Loader2 className="animate-spin" /></div>
                ) : dateBookings.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">No bookings found for this date.</div>
                ) : (
                  <div className="space-y-3">
                    {dateBookings.map((booking) => (
                      <BookingItem
                        key={booking.id}
                        booking={booking}
                        onComplete={(id, noShow) => {
                          setPendingBookingId(id);
                          noShow ? setShowNoShowConfirm(true) : setShowCompleteConfirm(true);
                        }}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* DIALOGS */}
      <Dialog open={showSalonQr} onOpenChange={setShowSalonQr}>
        <DialogContent className="sm:max-w-md flex flex-col items-center">
          <DialogHeader><DialogTitle>Salon Check-in QR</DialogTitle></DialogHeader>
          <div className="bg-white p-4 rounded-xl mt-4">
            <QRCodeSVG value={salonURL} size={200} />
          </div>
          <p className="mt-4 font-bold">{salon?.name}</p>
        </DialogContent>
      </Dialog>

      {/* Complete Confirmation Dialog */}
      <ConfirmDialog
        open={showCompleteConfirm}
        onOpenChange={setShowCompleteConfirm}
        title="Complete Booking?"
        description="Are you sure you want to mark this booking as completed? This action cannot be undone."
        confirmLabel="Complete"
        isLoading={completeMutation.isPending}
        onConfirm={() => handleConfirmComplete(false)}
        icon={<CheckCircle className="h-5 w-5 text-green-500" />}
      />

      {/* No Show Confirmation Dialog */}
      <ConfirmDialog
        open={showNoShowConfirm}
        onOpenChange={setShowNoShowConfirm}
        title="Mark as No Show?"
        description="Are you sure you want to mark this booking as a no-show? This action cannot be undone."
        confirmLabel="Mark No Show"
        variant="destructive"
        isLoading={completeMutation.isPending}
        onConfirm={() => handleConfirmComplete(true)}
        icon={<XCircle className="h-5 w-5 text-destructive" />}
      />
    </Layout>
  );
}

// Sub-components for cleaner code
function StatCard({ title, value, icon }: { title: string; value: any; icon: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-4">
        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">{icon}</div>
        <div>
          <p className="text-xs text-muted-foreground">{title}</p>
          <p className="text-xl font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function BookingItem({ booking, onComplete }: { booking: any; onComplete: (id: string, ns: boolean) => void }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border bg-card gap-4">
      <div className="flex items-center gap-4">
        <div className="text-center bg-muted p-2 rounded-lg min-w-[80px]">
          <div className="text-sm font-bold text-primary">{formatTimeToLocal(booking.startTime)}</div>
        </div>
        <div>
          <p className="font-bold">{booking.user?.fullName}</p>
          <p className="text-xs text-muted-foreground">{booking.service?.name}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant={booking.status === 'booked' ? 'default' : 'secondary'}>
          {booking.status}
        </Badge>
        {booking.status === 'booked' && (
          <>
            <Button size="sm" variant="outline" onClick={() => onComplete(booking.id, false)}>
              <CheckCircle className="h-4 w-4 mr-1" /> Complete
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onComplete(booking.id, true)}>
              <XCircle className="h-4 w-4 text-destructive" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}