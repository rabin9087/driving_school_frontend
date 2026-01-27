import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { CountryCodeSelect, countryCodes } from '@/components/auth/CountryCodeSelect';
import { cn } from '@/lib/utils';

interface PhoneInputProps {
  value: string;
  onChange: (fullPhone: string) => void;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
}

// Countries that use trunk prefix '0' which should be removed when formatting
const COUNTRIES_WITH_TRUNK_PREFIX = [
  'AU', 'GB', 'DE', 'FR', 'IT', 'NL', 'BE', 'AT', 'CH', 'NZ', 'IE', 'ZA', 
  'IN', 'PK', 'BD', 'MY', 'SG', 'ID', 'PH', 'TH', 'VN', 'JP', 'KR', 'TW', 'HK'
];

// Format phone for API (E.164 format)
export function formatPhoneForAPI(phoneNumber: string, countryCode: string): string {
  let digits = phoneNumber.replace(/\D/g, '');

  // Remove leading zero for countries that use trunk prefix
  if (COUNTRIES_WITH_TRUNK_PREFIX.includes(countryCode) && digits.startsWith('0')) {
    digits = digits.substring(1);
  }

  const country = countryCodes.find(c => c.code === countryCode);
  return `${country?.dial || '+1'}${digits}`;
}

// Format phone for display (localized format)
export function formatPhoneForDisplay(phone: string): string {
  if (!phone) return '';
  
  // Try to match country code and format nicely
  for (const country of countryCodes) {
    if (phone.startsWith(country.dial)) {
      const localNumber = phone.substring(country.dial.length);
      // Basic formatting: group digits
      const formatted = localNumber.replace(/(\d{3})(\d{3})(\d+)/, '$1 $2 $3');
      return `${country.flag} ${country.dial} ${formatted}`.trim();
    }
  }
  
  // Fallback: just return as-is
  return phone;
}

// Extract country code from full phone number
export function extractCountryCode(phone: string): { countryCode: string; localNumber: string } {
  if (!phone) return { countryCode: 'US', localNumber: '' };
  
  // Sort by dial code length descending to match longer codes first
  const sortedCountries = [...countryCodes].sort((a, b) => b.dial.length - a.dial.length);
  
  for (const country of sortedCountries) {
    if (phone.startsWith(country.dial)) {
      return {
        countryCode: country.code,
        localNumber: phone.substring(country.dial.length),
      };
    }
  }
  
  return { countryCode: 'US', localNumber: phone.replace(/^\+/, '') };
}

export function PhoneInput({
  value,
  onChange,
  disabled = false,
  className,
  placeholder = '555 000 0000',
}: PhoneInputProps) {
  // Extract initial country code and local number from value
  const initial = extractCountryCode(value);
  const [countryCode, setCountryCode] = useState(initial.countryCode);
  const [localPhone, setLocalPhone] = useState(initial.localNumber);

  // Load preferred country code from localStorage
  useEffect(() => {
    const savedCountryCode = localStorage.getItem('preferredCountryCode');
    if (savedCountryCode && countryCodes.some(c => c.code === savedCountryCode)) {
      setCountryCode(savedCountryCode);
    }
  }, []);

  // Update local state when value changes externally
  useEffect(() => {
    if (value) {
      const extracted = extractCountryCode(value);
      setCountryCode(extracted.countryCode);
      setLocalPhone(extracted.localNumber);
    }
  }, [value]);

  const handleCountryChange = (code: string) => {
    setCountryCode(code);
    localStorage.setItem('preferredCountryCode', code);
    
    // Notify parent with new formatted phone
    if (localPhone) {
      const formatted = formatPhoneForAPI(localPhone, code);
      onChange(formatted);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newLocal = e.target.value;
    setLocalPhone(newLocal);
    
    // Notify parent with formatted phone
    if (newLocal.trim()) {
      const formatted = formatPhoneForAPI(newLocal, countryCode);
      onChange(formatted);
    } else {
      onChange('');
    }
  };

  return (
    <div className={cn('flex gap-2', className)}>
      <CountryCodeSelect
        value={countryCode}
        onChange={handleCountryChange}
        disabled={disabled}
      />
      <Input
        type="tel"
        placeholder={placeholder}
        value={localPhone}
        onChange={handlePhoneChange}
        disabled={disabled}
        className="h-12 flex-1"
      />
    </div>
  );
}
