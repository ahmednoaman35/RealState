import { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import { propertyService } from '@/services/propertyService';
import { Property, PropertyTypeLabels, PropertyFilterParams } from '@/types';

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  
  const [filters, setFilters] = useState<PropertyFilterParams>({
    pageNumber: 1,
    pageSize: 12,
    sortBy: 'created',
    sortDescending: true,
  });

  useEffect(() => {
    loadProperties();
  }, [filters]);

  const loadProperties = async () => {
    setIsLoading(true);
    try {
      const data = await propertyService.getAll(filters);
      setProperties(data.data);
      setTotalPages(data.totalPages);
    } catch (error) {
      // Error handled by interceptor
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (key: keyof PropertyFilterParams, value: any) => {
    setFilters({ ...filters, [key]: value, pageNumber: 1 });
  };

  const clearFilters = () => {
    setFilters({
      pageNumber: 1,
      pageSize: 12,
      sortBy: 'created',
      sortDescending: true,
    });
  };

  const handlePageChange = (newPage: number) => {
    setFilters({ ...filters, pageNumber: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">جميع العقارات</h1>
          <p className="text-gray-600">استكشف العقارات المتاحة</p>
        </div>
        
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="btn-outline flex items-center gap-2"
        >
          <SlidersHorizontal className="w-5 h-5" />
          الفلاتر
        </button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="card p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">فلتر النتائج</h3>
            <button
              onClick={clearFilters}
              className="text-red-600 hover:text-red-700 flex items-center gap-1"
            >
              <X className="w-4 h-4" />
              مسح الفلاتر
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* City */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المدينة
              </label>
              <input
                type="text"
                value={filters.city || ''}
                onChange={(e) => handleFilterChange('city', e.target.value)}
                className="input-field"
                placeholder="القاهرة"
              />
            </div>

            {/* Property Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                نوع العقار
              </label>
              <select
                value={filters.propertyType || ''}
                onChange={(e) => handleFilterChange('propertyType', e.target.value ? Number(e.target.value) : undefined)}
                className="input-field"
              >
                <option value="">الكل</option>
                {Object.entries(PropertyTypeLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                السعر من
              </label>
              <input
                type="number"
                value={filters.minPrice || ''}
                onChange={(e) => handleFilterChange('minPrice', e.target.value ? Number(e.target.value) : undefined)}
                className="input-field"
                placeholder="0"
              />
            </div>

            {/* Max Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                السعر إلى
              </label>
              <input
                type="number"
                value={filters.maxPrice || ''}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
                className="input-field"
                placeholder="10000000"
              />
            </div>

            {/* Bedrooms */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                غرف النوم (الحد الأدنى)
              </label>
              <input
                type="number"
                value={filters.minBedrooms || ''}
                onChange={(e) => handleFilterChange('minBedrooms', e.target.value ? Number(e.target.value) : undefined)}
                className="input-field"
                placeholder="0"
              />
            </div>

            {/* Bathrooms */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الحمامات (الحد الأدنى)
              </label>
              <input
                type="number"
                value={filters.minBathrooms || ''}
                onChange={(e) => handleFilterChange('minBathrooms', e.target.value ? Number(e.target.value) : undefined)}
                className="input-field"
                placeholder="0"
              />
            </div>

            {/* Amenities */}
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المرافق
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filters.hasParking || false}
                    onChange={(e) => handleFilterChange('hasParking', e.target.checked || undefined)}
                    className="w-4 h-4 text-gold-600"
                  />
                  <span>موقف سيارات</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filters.hasGarden || false}
                    onChange={(e) => handleFilterChange('hasGarden', e.target.checked || undefined)}
                    className="w-4 h-4 text-gold-600"
                  />
                  <span>حديقة</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filters.hasPool || false}
                    onChange={(e) => handleFilterChange('hasPool', e.target.checked || undefined)}
                    className="w-4 h-4 text-gold-600"
                  />
                  <span>مسبح</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {isLoading ? (
        <div className="text-center py-16">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gold-600 border-t-transparent"></div>
          <p className="text-gray-600 mt-4">جاري التحميل...</p>
        </div>
      ) : properties.length === 0 ? (
        <div className="text-center py-16">
          <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">لا توجد نتائج</h3>
          <p className="text-gray-600">جرب تغيير معايير البحث</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} onFavoriteChange={loadProperties} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <button
                onClick={() => handlePageChange(filters.pageNumber! - 1)}
                disabled={filters.pageNumber === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                السابق
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-4 py-2 border rounded-lg ${
                    page === filters.pageNumber
                      ? 'bg-gold-600 text-white border-gold-600'
                      : 'border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              
              <button
                onClick={() => handlePageChange(filters.pageNumber! + 1)}
                disabled={filters.pageNumber === totalPages}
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
