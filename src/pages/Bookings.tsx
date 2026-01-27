import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Loader2, QrCode, XCircle } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useBookings, useCancelBooking } from '@/hooks/useBookings';
import { useAuth } from '@/lib/auth-context';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Navigate } from 'react-router-dom';

function formatToOriginalTime(isoString: string): string {
  if (!isoString) return "";

  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', {
    timeZone: 'UTC',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

export default function Bookings() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
  const [selectedBooking, setSelectedBooking] = useState<string | null>(null);
  const [showQr, setShowQr] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [pendingCancelId, setPendingCancelId] = useState<string | null>(null);

  const { data, isLoading, error } = useBookings({
    status: activeTab === 'upcoming' ? 'booked' : 'all',
  });

  const cancelMutation = useCancelBooking();

  const bookings = data?.data || [];
  const upcomingBookings = bookings.filter(b => b.status === 'booked');
  const pastBookings = bookings.filter(b => b.status !== 'booked');

  const displayedBookings = activeTab === 'upcoming' ? upcomingBookings : pastBookings;

  const handleCancelClick = (bookingId: string) => {
    setPendingCancelId(bookingId);
    setShowCancelConfirm(true);
  };

  const handleConfirmCancel = async () => {
    if (!pendingCancelId) return;
    
    try {
      await cancelMutation.mutateAsync({ bookingId: pendingCancelId });
      toast.success('Booking cancelled successfully');
      setShowCancelConfirm(false);
      setPendingCancelId(null);
    } catch {
      toast.error('Failed to cancel booking');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'booked':
        return <Badge className="bg-blue-500">Upcoming</Badge>;
      case 'completed':
        return <Badge className="bg-green-500">Completed</Badge>;
      case 'cancelled':
        return <Badge variant="secondary">Cancelled</Badge>;
      case 'no_show':
        return <Badge variant="destructive">No Show</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (authLoading) {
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

  const currentBooking = bookings.find(b => b.id === selectedBooking);

  return (
    <Layout>
      <div className="min-h-screen py-20 md:py-24 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="text-center mb-6">
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">My Bookings</h1>
              <p className="text-muted-foreground text-sm md:text-base">
                View and manage your salon appointments
              </p>
            </div>

            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'upcoming' | 'past')}>
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                <TabsTrigger value="past">Past</TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab}>
                {isLoading && (
                  <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                )}

                {error && (
                  <div className="text-center py-20">
                    <p className="text-destructive">Failed to load bookings.</p>
                  </div>
                )}

                {!isLoading && !error && displayedBookings.length === 0 && (
                  <div className="text-center py-20">
                    <Calendar className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                    <p className="text-muted-foreground text-lg">
                      {activeTab === 'upcoming' 
                        ? 'No upcoming bookings'
                        : 'No past bookings'
                      }
                    </p>
                    {activeTab === 'upcoming' && (
                      <Button className="mt-4 gradient-rose" asChild>
                        <a href="/salons">Browse Salons</a>
                      </Button>
                    )}
                  </div>
                )}

                <div className="space-y-4">
                  {displayedBookings.map((booking, index) => (
                    <motion.div
                      key={booking.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card>
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <CardTitle className="text-base md:text-lg truncate">
                                {booking.service?.name || 'Service'}
                              </CardTitle>
                              <p className="text-sm text-muted-foreground truncate">
                                {booking.salon?.name || 'Salon'}
                              </p>
                            </div>
                            {getStatusBadge(booking.status)}
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-4">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span className="hidden sm:inline">{format(new Date(booking.bookingDate), 'PPPP')}</span>
                              <span className="sm:hidden">{format(new Date(booking.bookingDate), 'PP')}</span>
                            </div>

                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {formatToOriginalTime(booking.startTime)} - {formatToOriginalTime(booking.endTime)}
                            </div>

                            {booking.service?.price && booking.service?.showPrice !== false && (
                              <div className="font-medium text-foreground">
                                ${Number(booking.service.price).toFixed(2)}
                              </div>
                            )}
                          </div>

                          {booking.status === 'booked' && (
                            <div className="flex flex-wrap gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedBooking(booking.id);
                                  setShowQr(true);
                                }}
                              >
                                <QrCode className="h-4 w-4 mr-1" />
                                Show QR
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                                onClick={() => handleCancelClick(booking.id)}
                                disabled={cancelMutation.isPending}
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                Cancel
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </div>

      {/* QR Code Dialog */}
      <Dialog open={showQr} onOpenChange={setShowQr}>
        <DialogContent className="max-w-[95vw] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Booking QR Code</DialogTitle>
            <DialogDescription>
              Show this QR code when you arrive at the salon
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center py-6">
            {currentBooking?.qrCode && (
              <QRCodeSVG 
                value={currentBooking.qrCode} 
                size={200}
                className="p-4 bg-white rounded-lg"
              />
            )}
            <p className="mt-4 text-sm text-muted-foreground text-center">
              {currentBooking?.service?.name} at {currentBooking?.salon?.name}
            </p>
            <p className="text-sm font-medium">
              {currentBooking && format(new Date(currentBooking.bookingDate), 'PPPP')} at {formatToOriginalTime(currentBooking?.startTime)}
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <ConfirmDialog
        open={showCancelConfirm}
        onOpenChange={setShowCancelConfirm}
        title="Cancel Booking?"
        description="Are you sure you want to cancel this booking? This action cannot be undone."
        confirmLabel="Cancel Booking"
        variant="destructive"
        isLoading={cancelMutation.isPending}
        onConfirm={handleConfirmCancel}
        icon={<XCircle className="h-5 w-5 text-destructive" />}
      />
    </Layout>
  );
}
