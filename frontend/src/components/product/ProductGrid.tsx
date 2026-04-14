import { memo } from 'react';
import { Product } from '@/data/mockData';
import ProductCard from './ProductCard';
import { ProductGridSkeleton } from '@/components/Skeletons';

interface ProductGridProps {
  products: Product[];
  title?: string;
  loading?: boolean;
}

const ProductGrid = memo(({ products, title, loading }: ProductGridProps) => {
  if (loading) {
    return (
      <section id="products" dir="rtl">
        {title && <h2 className="text-2xl font-bold mb-6">{title}</h2>}
        <ProductGridSkeleton />
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">لا توجد منتجات متاحة</p>
      </div>
    );
  }

  return (
    <section id="products" dir="rtl">
      {title && (
        <h2 className="text-2xl font-bold mb-6">{title}</h2>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
});

ProductGrid.displayName = 'ProductGrid';
export default ProductGrid;
