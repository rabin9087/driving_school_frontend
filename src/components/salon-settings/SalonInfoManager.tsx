import { useState, useEffect } from 'react';
import { Loader2, Save, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { useSalon, useUpdateSalon } from '@/hooks/useSalons';
import { toast } from 'sonner';

interface SalonInfoManagerProps {
  salonId: string;
}

export function SalonInfoManager({ salonId }: SalonInfoManagerProps) {
  const { data: salon, isLoading } = useSalon(salonId);
  const updateMutation = useUpdateSalon();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    if (salon) {
      setName(salon.name || '');
      setDescription(salon.description || '');
      setAddress(salon.address || '');
      setCity(salon.city || '');
      setPhone(salon.phone || '');
      setEmail(salon.email || '');
      setImageUrl(salon.imageUrl || '');
    }
  }, [salon]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await updateMutation.mutateAsync({
        salonId,
        name: name.trim() || undefined,
        description: description.trim() || undefined,
        address: address.trim() || undefined,
        city: city.trim() || undefined,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        imageUrl: imageUrl || undefined,
      });
      toast.success('Salon info updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update salon');
    }
  };

  // Handle image upload separately for instant updates
  const handleImageChange = async (url: string) => {
    setImageUrl(url);
    try {
      await updateMutation.mutateAsync({
        salonId,
        imageUrl: url || undefined,
      });
      toast.success('Salon image updated');
    } catch (error: any) {
      toast.error('Failed to update salon image');
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Store className="h-5 w-5" />
          Salon Information
        </CardTitle>
        <CardDescription>
          Update your salon's basic information and photo
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Salon Image */}
          <div className="space-y-2">
            <Label>Salon Photo</Label>
            <ImageUpload
              type="salon"
              value={imageUrl}
              onChange={handleImageChange}
              disabled={updateMutation.isPending}
            />
          </div>

          {/* Name & Description */}
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Salon Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter salon name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your salon..."
                className="resize-none"
                rows={3}
              />
            </div>
          </div>

          {/* Address */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street address"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
              />
            </div>
          </div>

          {/* Contact */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1234567890"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="salon@example.com"
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full gradient-rose"
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? (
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
  );
}
