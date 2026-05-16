import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import { favoriteService } from '@/services/favoriteService';
import { Property } from '@/types';

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    loadFavorites();
  }, [currentPage]);

  const loadFavorites = async () => {
    setIsLoading(true);
    try {
      const data = await favoriteService.getMyFavorites(currentPage, 12);
      setFavorites(data.data);
      setTotalPages(data.totalPages);
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gold-600 border-t-transparent"></div>
          <p className="text-gray-600 mt-4">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Heart className="w-10 h-10 text-red-500 fill-current" />
          <h1 className="text-4xl font-bold">المفضلة</h1>
        </div>
        <p className="text-gray-600">العقارات التي قمت بإضافتها للمفضلة</p>
      </div>

      {/* Content */}
      {favorites.length === 0 ? (
        <div className="text-center py-16">
          <Heart className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            لا توجد عقارات في المفضلة
          </h3>
          <p className="text-gray-600 mb-6">
            ابدأ بإضافة العقارات التي تعجبك إلى قائمة المفضلة
          </p>
          <a href="/properties" className="btn-primary inline-block">
            استكشف العقارات
          </a>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {favorites.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onFavoriteChange={loadFavorites}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                السابق
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-4 py-2 border rounded-lg ${
                    page === currentPage
                      ? 'bg-gold-600 text-white border-gold-600'
                      : 'border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                التالي
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
