import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Loader2, Save, Phone, ArrowLeft } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth-context';
import { useUpdateUser } from '@/hooks/useUsers';
import { toast } from 'sonner';
import { Navigate, Link } from 'react-router-dom';
import { ImageUpload } from '@/components/ui/ImageUpload';

export default function Profile() {
  const { user, profile, isAuthenticated, loading: authLoading, refreshUser } = useAuth();
  const updateUser = useUpdateUser();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || '');
      setEmail(profile.email || '');
      setAvatarUrl(profile.avatarUrl || '');
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await updateUser.mutateAsync({
        fullName: fullName.trim() || undefined,
        avatarUrl: avatarUrl.trim() || undefined,
      });
      await refreshUser();
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update profile');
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

  return (
    <Layout>
      <div className="min-h-screen py-20 md:py-24 px-4">
        <div className="container mx-auto max-w-lg">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
              <Button variant="ghost" size="icon" asChild>
                <Link to="/bookings">
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
              <div>
                <h1 className="font-display text-2xl md:text-3xl font-bold">My Profile</h1>
                <p className="text-muted-foreground text-sm">Update your personal information</p>
              </div>
            </div>

            <Card>
              <CardHeader className="text-center pb-4">
                <div className="flex justify-center mb-4">
                  <ImageUpload
                    type="avatar"
                    value={avatarUrl}
                    onChange={setAvatarUrl}
                    fallback={fullName || 'U'}
                  />
                </div>
                <CardTitle>{fullName || 'Your Name'}</CardTitle>
                <CardDescription>{profile?.phone}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Full Name
                    </Label>
                    <Input
                      id="fullName"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      value={profile?.phone || ''}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      Phone number cannot be changed
                    </p>
                  </div>

                  {/* Avatar is now uploaded via ImageUpload above */}

                  <Button 
                    type="submit" 
                    className="w-full gradient-rose mt-6" 
                    disabled={updateUser.isPending}
                  >
                    {updateUser.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
