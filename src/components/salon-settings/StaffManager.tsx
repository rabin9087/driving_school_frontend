import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, UserPlus, Trash2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import apiClient from '@/lib/api/client';
import { toast } from 'sonner';
import { CountryCodeSelect, countryCodes } from '../auth/CountryCodeSelect';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setCountryCode } from '@/store/slices/authSlice';

interface StaffMember {
  id: string;
  userId: string;
  role: 'salon_admin' | 'salon_staff';
  user?: {
    id: string;
    fullName: string;
    phone: string;
  };
}

interface StaffManagerProps {
  salonId: string;
}

// --- API Functions ---
async function getSalonStaff(salonId: string): Promise<StaffMember[]> {
  const response = await apiClient.get<{ data: StaffMember[] }>(`/salons/${salonId}/staff`);
  return response.data.data;
}

async function addStaffMember(salonId: string, phone: string, role: 'salon_admin' | 'salon_staff') {
  const response = await apiClient.post(`/salons/${salonId}/staff`, { phone, role });
  return response.data;
}

async function removeStaffMember(salonId: string, membershipId: string) {
  const response = await apiClient.delete(`/salons/${salonId}/staff/${membershipId}`);
  return response.data;
}


// Countries that use trunk prefix '0' which should be removed when formatting
const COUNTRIES_WITH_TRUNK_PREFIX = ['AU', 'GB', 'DE', 'FR', 'IT', 'NL', 'BE', 'AT', 'CH', 'NZ', 'IE', 'ZA', 'IN', 'PK', 'BD', 'MY', 'SG', 'ID', 'PH', 'TH', 'VN', 'JP', 'KR', 'TW', 'HK'];

const formatPhoneForOTP = (phoneNumber: string, countryCode: string): string => {
  let digits = phoneNumber.replace(/\D/g, '');

  // Remove leading zero for countries that use trunk prefix
  if (COUNTRIES_WITH_TRUNK_PREFIX.includes(countryCode) && digits.startsWith('0')) {
    digits = digits.substring(1);
  }

  const country = countryCodes.find(c => c.code === countryCode);
  return `${country?.dial || '+1'}${digits}`;
};
// --- Component ---
export function StaffManager({ salonId }: StaffManagerProps) {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [role, setRole] = useState<'salon_admin' | 'salon_staff'>('salon_staff');
  const [localPhone, setLocalPhone] = useState('');

  const { countryCode } = useAppSelector((state) => state.auth);
  // Fetch Staff
  const { data: staff, isLoading } = useQuery({
    queryKey: ['salon-staff', salonId],
    queryFn: () => getSalonStaff(salonId),
    enabled: !!salonId,
  });

  // Add Staff Mutation
  const addMutation = useMutation({
    mutationFn: () => {
      // Clean and combine phone number
      const fullPhone = formatPhoneForOTP(localPhone, countryCode);
      return addStaffMember(salonId, fullPhone, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salon-staff', salonId] });
      toast.success('Staff member added successfully');
      setShowAddDialog(false);
      setLocalPhone('');
      setRole('salon_staff');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to add staff member');
    },
  });

  // Remove Staff Mutation
  const removeMutation = useMutation({
    mutationFn: (membershipId: string) => removeStaffMember(salonId, membershipId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salon-staff', salonId] });
      toast.success('Staff member removed');
      setShowRemoveDialog(false);
      setSelectedStaff(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to remove staff member');
    },
  });

  const handleCountryCodeChange = (code: string) => {
    dispatch(setCountryCode(code));
  };
 

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Staff Members
            </CardTitle>
            <CardDescription>
              Add or remove staff who can manage bookings
            </CardDescription>
          </div>
          <Button onClick={() => setShowAddDialog(true)} size="sm" className="w-full sm:w-auto">
            <UserPlus className="h-4 w-4 mr-1" />
            Add Staff
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : staff?.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No staff members yet</p>
            <p className="text-sm">Add staff to help manage bookings</p>
          </div>
        ) : (
          <div className="space-y-3">
            {staff?.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-4 rounded-lg border bg-card"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="font-semibold text-primary">
                      {member.user?.fullName?.charAt(0) || 'S'}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium truncate">{member.user?.fullName || 'Unknown'}</p>
                    <p className="text-sm text-muted-foreground truncate">{member.user?.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant={member.role === 'salon_admin' ? 'default' : 'secondary'}>
                    {member.role === 'salon_admin' ? 'Admin' : 'Staff'}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:bg-destructive/10"
                    onClick={() => {
                      setSelectedStaff(member);
                      setShowRemoveDialog(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {/* --- Dialogs --- */}

      <Dialog open={showAddDialog} onOpenChange={(val) => {
        setShowAddDialog(val);
        if (!val) setLocalPhone('');
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Staff Member</DialogTitle>
            <DialogDescription>
              User must already have an account with this phone number.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="flex gap-2">
                <CountryCodeSelect
                  value={countryCode}
                  onChange={handleCountryCodeChange}
                  disabled={addMutation.isPending}
                />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="555 000 0000"
                  value={localPhone}
                  onChange={(e) => setLocalPhone(e.target.value)}
                  className="h-12 flex-1"
                  disabled={addMutation.isPending}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Role</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={role === 'salon_staff' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setRole('salon_staff')}
                  disabled={addMutation.isPending}
                >
                  Staff
                </Button>
                <Button
                  type="button"
                  variant={role === 'salon_admin' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setRole('salon_admin')}
                  disabled={addMutation.isPending}
                >
                  Admin
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)} disabled={addMutation.isPending}>
              Cancel
            </Button>
            <Button
              onClick={() => addMutation.mutate()}
              disabled={!localPhone.trim() || addMutation.isPending}
            >
              {addMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Add Staff
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Staff Member?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove {selectedStaff?.user?.fullName || 'this staff member'}?
              They will lose access to manage this salon immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={removeMutation.isPending}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => selectedStaff && removeMutation.mutate(selectedStaff.id)}
              disabled={removeMutation.isPending}
            >
              {removeMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Confirm Remove
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}