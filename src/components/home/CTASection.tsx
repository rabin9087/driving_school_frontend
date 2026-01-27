import { motion } from 'framer-motion';
import { ArrowRight, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function CTASection() {
  const navigate = useNavigate();

  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-8">
          {/* For Customers */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden gradient-cream p-8 md:p-12"
          >
            <div className="relative z-10">
              <span className="text-primary font-medium text-sm uppercase tracking-wider">
                For Customers
              </span>
              <h3 className="font-display text-2xl md:text-3xl font-bold mt-2 mb-4">
                Ready for Your Glow-Up?
              </h3>
              <p className="text-muted-foreground mb-6 max-w-sm">
                Browse hundreds of salons, compare services, and book your 
                appointment in minutes. Your perfect style awaits.
              </p>
              <Button onClick={() => navigate('/salons')} className="gradient-rose gap-2">
                Browse Salons
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 rounded-full bg-primary/10 blur-2xl" />
          </motion.div>

          {/* For Salon Owners */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden bg-charcoal p-8 md:p-12"
          >
            <div className="relative z-10">
              <span className="text-rose-gold-light font-medium text-sm uppercase tracking-wider">
                For Salon Owners
              </span>
              <h3 className="font-display text-2xl md:text-3xl font-bold mt-2 mb-4 text-primary-foreground">
                Grow Your Business
              </h3>
              <p className="text-primary-foreground/70 mb-6 max-w-sm">
                Join our platform to reach new customers, manage bookings 
                effortlessly, and grow your salon business.
              </p>
              <Button
                onClick={() => navigate('/register-salon')}
                variant="outline"
                className="bg-transparent border-rose-gold-light text-rose-gold-light hover:bg-rose-gold-light hover:text-charcoal gap-2"
              >
                <Building2 className="h-4 w-4" />
                Register Your Salon
              </Button>
            </div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 rounded-full bg-rose-gold/20 blur-2xl" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
