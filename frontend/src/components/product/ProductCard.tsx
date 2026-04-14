import { Link } from 'react-router-dom';
import { MapPin, Heart } from 'lucide-react';
import { Product } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { useState, memo } from 'react';
import { toggleLikeApi } from '@/services/productsService';
import { useAuth } from '@/contexts/AuthContext';

interface ProductCardProps {
  product: Product;
  className?: string;
}

const ProductCard = memo(({ product, className }: ProductCardProps) => {
  const { isAuthenticated } = useAuth();
  const [isLiked, setIsLiked] = useState(product.isLiked ?? false);
  const [likesCount, setLikesCount] = useState(product.likesCount ?? 0);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ar-DZ').format(price);
  };

  const formatLocation = () => {
    return product.location.split(' - ')[0];
  };

  const handleLikeClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return;
    // Optimistic update
    setIsLiked((prev) => !prev);
    setLikesCount((prev) => (isLiked ? prev - 1 : prev + 1));
    try {
      const res = await toggleLikeApi(product.id);
      setIsLiked(res.liked);
    } catch {
      // Revert on error
      setIsLiked((prev) => !prev);
      setLikesCount((prev) => (isLiked ? prev + 1 : prev - 1));
    }
  };

  return (
    <Link
      dir="rtl"
      to={`/product/${product.id}`}
      className={cn(
        'group block bg-card rounded-xl overflow-hidden border border-border transition-all duration-300',
        'hover:shadow-soft-lg hover:border-primary/30 hover:-translate-y-1',
        className
      )}
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={product.images[0]}
          alt={product.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Like Button with Counter */}
        <button
          onClick={handleLikeClick}
          className={cn(
            'absolute top-3 start-3 px-2 py-1.5 rounded-full transition-all duration-200 flex items-center gap-1',
            'bg-background/80 backdrop-blur-sm hover:bg-background',
            isLiked && 'text-destructive'
          )}
        >
          <Heart className={cn('h-4 w-4', isLiked && 'fill-current')} />
          <span className="text-xs font-medium">{likesCount}</span>
        </button>

        {/* Category Badge */}
        <div className="absolute bottom-3 end-3 px-3 py-1 rounded-full bg-background/80 backdrop-blur-sm text-xs font-medium">
          {product.categoryName ?? product.category}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
          {product.title}
        </h3>

        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-primary">
            {formatPrice(product.price)} د.ج
          </span>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            <span className="truncate max-w-[100px]">{formatLocation()}</span>
          </div>
        </div>
      </div>
    </Link>
  );
});

ProductCard.displayName = 'ProductCard';
export default ProductCard;
