import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Clock, Star, Loader2 } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useSalons } from '@/hooks/useSalons';
import { Link } from 'react-router-dom';

export default function Salons() {
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useSalons({
    search: search || undefined,
    city: city || undefined,
    page,
    limit: 12,
  });

  const salons = data?.data || [];
  const pagination = data?.pagination;

  return (
    <Layout>
      <div className="min-h-screen py-24 px-4">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="text-center mb-12">
              <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
                Find Your Perfect Salon
              </h1>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Browse our curated collection of premium salons and book your next appointment
              </p>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col md:flex-row gap-4 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search salons..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-10 h-12"
                />
              </div>
              <div className="relative w-full md:w-64">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="City"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setPage(1);
                  }}
                  className="pl-10 h-12"
                />
              </div>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="text-center py-20">
                <p className="text-destructive">Failed to load salons. Please try again.</p>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && salons.length === 0 && (
              <div className="text-center py-20">
                <p className="text-muted-foreground text-lg">No salons found matching your criteria.</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => {
                    setSearch('');
                    setCity('');
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            )}

            {/* Salon Grid */}
            {!isLoading && salons.length > 0 && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {salons.map((salon, index) => (
                  <motion.div
                    key={salon.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link to={`/salons/${salon.id}`}>
                      <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full">
                        <div className="aspect-video bg-muted relative">
                          {salon.imageUrl ? (
                            <img
                              src={salon.imageUrl}
                              alt={salon.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                              <span className="text-4xl font-display font-bold text-primary/40">
                                {salon.name.charAt(0)}
                              </span>
                            </div>
                          )}
                          <Badge className="absolute top-3 right-3 bg-background/90 text-foreground">
                            <Star className="h-3 w-3 mr-1 fill-amber-400 text-amber-400" />
                            4.8
                          </Badge>
                        </div>
                        <CardContent className="p-4">
                          <h3 className="font-display text-lg font-semibold mb-1">
                            {salon.name}
                          </h3>
                          <div className="flex items-center text-sm text-muted-foreground mb-2">
                            <MapPin className="h-4 w-4 mr-1" />
                            {salon.city}
                          </div>
                          {salon.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                              {salon.description}
                            </p>
                          )}
                          <div className="flex items-center text-xs text-muted-foreground">
                            <Clock className="h-3 w-3 mr-1" />
                            {salon.operatingHours?.monday?.closed 
                              ? 'Closed Mondays'
                              : `${salon.operatingHours?.monday?.open} - ${salon.operatingHours?.monday?.close}`
                            }
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <span className="flex items-center px-4 text-sm text-muted-foreground">
                  Page {page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                  disabled={page === pagination.totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
