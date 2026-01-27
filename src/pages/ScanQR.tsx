import { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, CheckCircle, XCircle, QrCode, ArrowLeft } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { QRScanner } from '@/components/scanner/QRScanner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useBookingByQr, useCompleteBooking } from '@/hooks/useBookings';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Link, Navigate, useNavigate } from 'react-router-dom';

export default function ScanQR() {
  const { isAuthenticated, loading: authLoading, salonMemberships } = useAuth();
  const [scannedQr, setScannedQr] = useState('');
  const [showResult, setShowResult] = useState(false);
  const navigate = useNavigate()
  const { data: booking, isLoading } = useBookingByQr(scannedQr);
  const completeMutation = useCompleteBooking();

  const handleScan = (qrCode: string) => {
    setScannedQr(qrCode);
    setShowResult(true);
  };

  const handleComplete = async (bookingId: string, noShow: boolean = false) => {
    try {
      await completeMutation.mutateAsync({ bookingId, markNoShow: noShow });
      toast.success(noShow ? 'Marked as no-show' : 'Booking completed successfully');
      setShowResult(false);
      setScannedQr('');
    } catch {
      toast.error('Failed to complete booking');
    }
  };

  const handleScanAnother = () => {
    setShowResult(false);
    setScannedQr('');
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

  if (salonMemberships.length === 0) {
    return (
      <Layout>
        <div className="min-h-screen py-24 px-4">
          <div className="container mx-auto max-w-md text-center">
            <QrCode className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h1 className="font-display text-2xl font-bold mb-2">No Access</h1>
            <p className="text-muted-foreground">
              You need to be a salon staff member to use the QR scanner.
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen py-24 px-4">
        <div className="container mx-auto max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <button onClick={() => navigate(-1)}>
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="text-center mb-8">
              <h1 className="font-display text-3xl font-bold mb-2">
                Scan QR Code
              </h1>
              <p className="text-muted-foreground">
                Scan a customer's booking QR code to complete their check-in
              </p>
            </div>

            {!showResult ? (
              <QRScanner
                onScan={handleScan}
                onError={(error) => toast.error(error)}
              />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <QrCode className="h-5 w-5" />
                    Booking Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading && (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  )}

                  {!isLoading && !booking && (
                    <div className="text-center py-8">
                      <XCircle className="h-12 w-12 mx-auto text-destructive mb-2" />
                      <p className="text-muted-foreground mb-4">
                        No booking found for this QR code
                      </p>
                      <Button variant="outline" onClick={handleScanAnother}>
                        Scan Another
                      </Button>
                    </div>
                  )}

                  {booking && (
                    <div className="space-y-4">
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="text-muted-foreground">Customer:</div>
                          <div className="font-medium">{booking.user?.fullName}</div>
                          
                          <div className="text-muted-foreground">Phone:</div>
                          <div className="font-medium">{booking.user?.phone || '-'}</div>
                          
                          <div className="text-muted-foreground">Service:</div>
                          <div className="font-medium">{booking.service?.name}</div>
                          
                          <div className="text-muted-foreground">Date:</div>
                          <div className="font-medium">
                            {format(new Date(booking.bookingDate), 'PPP')}
                          </div>
                          
                          <div className="text-muted-foreground">Time:</div>
                          <div className="font-medium">
                            {booking.startTime} - {booking.endTime}
                          </div>
                          
                          <div className="text-muted-foreground">Status:</div>
                          <div>
                            <Badge className={
                              booking.status === 'booked' ? 'bg-blue-500' :
                              booking.status === 'completed' ? 'bg-green-500' :
                              booking.status === 'no_show' ? 'bg-amber-500' :
                              'bg-destructive'
                            }>
                              {booking.status.replace('_', ' ')}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {booking.status === 'booked' && (
                        <div className="space-y-2">
                          <Button
                            className="w-full gradient-rose"
                            onClick={() => handleComplete(booking.id)}
                            disabled={completeMutation.isPending}
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Complete Check-in
                          </Button>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              className="flex-1"
                              onClick={() => handleComplete(booking.id, true)}
                              disabled={completeMutation.isPending}
                            >
                              Mark No-Show
                            </Button>
                            <Button
                              variant="outline"
                              className="flex-1"
                              onClick={handleScanAnother}
                            >
                              Scan Another
                            </Button>
                          </div>
                        </div>
                      )}

                      {booking.status !== 'booked' && (
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={handleScanAnother}
                        >
                          Scan Another QR
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
