import { motion } from 'framer-motion';
import { Calendar, Clock, QrCode, Star, Shield, Zap } from 'lucide-react';

const features = [
  {
    icon: Calendar,
    title: 'Easy Booking',
    description: 'Book appointments in seconds with our intuitive scheduling system.',
  },
  {
    icon: Clock,
    title: 'Real-Time Availability',
    description: 'See live slot availability and pick the perfect time for you.',
  },
  {
    icon: QrCode,
    title: 'QR Check-In',
    description: 'Quick check-in at the salon with your unique booking QR code.',
  },
  {
    icon: Star,
    title: 'Top-Rated Salons',
    description: 'Browse reviews and find the best-rated salons in your area.',
  },
  {
    icon: Shield,
    title: 'Secure Payments',
    description: 'Your data and payments are protected with enterprise security.',
  },
  {
    icon: Zap,
    title: 'Instant Confirmation',
    description: 'Receive instant booking confirmations via email and SMS.',
  },
];

export function FeaturesSection() {
  return (
    <section className="py-24 bg-secondary/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-primary font-medium text-sm uppercase tracking-wider">Features</span>
          <h2 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-4">
            Why Choose GlamBook?
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            We've reimagined the salon booking experience to make it seamless, 
            secure, and delightful for both customers and salon owners.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group bg-card rounded-2xl p-6 shadow-soft hover:shadow-medium transition-all duration-300 border border-border/50"
            >
              <div className="w-12 h-12 rounded-xl gradient-rose flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <feature.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="font-display text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
