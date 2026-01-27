import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Building2, 
  Users, 
  CheckCircle, 
  XCircle, 
  Loader2,
  Shield,
  AlertTriangle
} from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useSalons, useApproveSalon } from '@/hooks/useSalons';
import { useUsers } from '@/hooks/useUsers';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Navigate } from 'react-router-dom';

export default function Admin() {
  const { isAuthenticated, loading: authLoading, isSuperAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('salons');
  const [salonStatus, setSalonStatus] = useState<string>('pending');
  const [userSearch, setUserSearch] = useState('');

  const { data: salonsData, isLoading: salonsLoading } = useSalons({
    status: salonStatus,
    limit: 50,
  });

  const { data: usersData, isLoading: usersLoading } = useUsers({
    search: userSearch || undefined,
    limit: 50,
  });

  const approveMutation = useApproveSalon();

  const handleSalonAction = async (salonId: string, action: 'approve' | 'reject' | 'suspend') => {
    try {
      await approveMutation.mutateAsync({ salonId, action });
      toast.success(`Salon ${action}d successfully`);
    } catch {
      toast.error(`Failed to ${action} salon`);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>;
      case 'approved':
        return <Badge className="bg-green-500">Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      case 'suspended':
        return <Badge className="bg-amber-500">Suspended</Badge>;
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

  if (!isSuperAdmin) {
    return (
      <Layout>
        <div className="min-h-screen py-24 px-4">
          <div className="container mx-auto max-w-2xl text-center">
            <Shield className="h-16 w-16 mx-auto text-destructive mb-4" />
            <h1 className="font-display text-4xl font-bold mb-4">Access Denied</h1>
            <p className="text-muted-foreground">
              You don't have permission to access the admin dashboard.
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  const salons = salonsData?.data || [];
  const users = usersData?.data || [];

  return (
    <Layout>
      <div className="min-h-screen py-24 px-4">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mb-8">
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
                Super Admin Dashboard
              </h1>
              <p className="text-muted-foreground">
                Manage salons, users, and platform settings
              </p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-6">
                <TabsTrigger value="salons" className="gap-2">
                  <Building2 className="h-4 w-4" />
                  Salons
                </TabsTrigger>
                <TabsTrigger value="users" className="gap-2">
                  <Users className="h-4 w-4" />
                  Users
                </TabsTrigger>
              </TabsList>

              {/* Salons Tab */}
              <TabsContent value="salons">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Salon Management</CardTitle>
                      <div className="flex gap-2">
                        {['pending', 'approved', 'rejected', 'suspended'].map((status) => (
                          <Button
                            key={status}
                            size="sm"
                            variant={salonStatus === status ? 'default' : 'outline'}
                            onClick={() => setSalonStatus(status)}
                          >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {salonsLoading && (
                      <div className="flex items-center justify-center py-10">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      </div>
                    )}

                    {!salonsLoading && salons.length === 0 && (
                      <div className="text-center py-10 text-muted-foreground">
                        No {salonStatus} salons found
                      </div>
                    )}

                    <div className="space-y-4">
                      {salons.map((salon) => (
                        <div
                          key={salon.id}
                          className="flex items-center justify-between p-4 rounded-lg border bg-card"
                        >
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold">{salon.name}</h3>
                              {getStatusBadge(salon.status)}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {salon.city} • Created {format(new Date(salon.createdAt), 'PP')}
                            </p>
                            {salon.description && (
                              <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                                {salon.description}
                              </p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            {salon.status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  className="bg-green-600 hover:bg-green-700"
                                  onClick={() => handleSalonAction(salon.id, 'approve')}
                                  disabled={approveMutation.isPending}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleSalonAction(salon.id, 'reject')}
                                  disabled={approveMutation.isPending}
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Reject
                                </Button>
                              </>
                            )}
                            {salon.status === 'approved' && (
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button size="sm" variant="outline" className="text-amber-600">
                                    <AlertTriangle className="h-4 w-4 mr-1" />
                                    Suspend
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Suspend Salon?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will temporarily disable the salon and prevent new bookings.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleSalonAction(salon.id, 'suspend')}
                                    >
                                      Suspend
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            )}
                            {salon.status === 'suspended' && (
                              <Button
                                size="sm"
                                className="bg-green-600 hover:bg-green-700"
                                onClick={() => handleSalonAction(salon.id, 'approve')}
                                disabled={approveMutation.isPending}
                              >
                                Reactivate
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Users Tab */}
              <TabsContent value="users">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>User Management</CardTitle>
                      <Input
                        placeholder="Search users..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        className="w-64"
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    {usersLoading && (
                      <div className="flex items-center justify-center py-10">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      </div>
                    )}

                    {!usersLoading && users.length === 0 && (
                      <div className="text-center py-10 text-muted-foreground">
                        No users found
                      </div>
                    )}

                    <div className="space-y-3">
                      {users.map((user) => (
                        <div
                          key={user.id}
                          className="flex items-center justify-between p-4 rounded-lg border bg-card"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="font-semibold text-primary">
                                {user.fullName?.charAt(0) || 'U'}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium">{user.fullName}</p>
                              <p className="text-sm text-muted-foreground">{user.phone}</p>
                            </div>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Joined {format(new Date(user.createdAt), 'PP')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
