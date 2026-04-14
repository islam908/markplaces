import { useState, useEffect } from 'react';
import { fetchCategoriesApi, type ApiCategory } from '@/services/productsService';
import {
  Smartphone, Car, Home, Shirt, Sofa, Refrigerator,
  Wrench, Briefcase, Dumbbell, BookOpen, Cat, Package
} from 'lucide-react';
import { cn } from '@/lib/utils';

const iconMap: Record<string, React.ElementType> = {
  smartphone: Smartphone,
  car: Car,
  home: Home,
  shirt: Shirt,
  sofa: Sofa,
  refrigerator: Refrigerator,
  wrench: Wrench,
  briefcase: Briefcase,
  dumbbell: Dumbbell,
  'book-open': BookOpen,
  cat: Cat,
  package: Package,
};

interface CategoryPillsProps {
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
}

const CategoryPills = ({ selectedCategory, onSelectCategory }: CategoryPillsProps) => {
  const [categories, setCategories] = useState<ApiCategory[]>([]);

  useEffect(() => {
    fetchCategoriesApi().then(setCategories).catch(() => {});
  }, []);

  return (
    <div className="w-full overflow-hidden">
      <div className="overflow-x-auto py-4 scrollbar-hide -mx-1 px-1">
        <div className="flex gap-3 px-1 min-w-max">
        <button
          onClick={() => onSelectCategory(null)}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-200',
            'hover:shadow-soft hover:border-primary/50',
            selectedCategory === null
              ? 'bg-primary text-primary-foreground border-primary shadow-soft'
              : 'bg-card border-border text-foreground'
          )}
        >
          <span className="text-sm font-medium">الكل</span>
        </button>
        {categories.map((category) => {
          const Icon = iconMap[category.icon] || Package;
          const isSelected = selectedCategory === category.slug;
          return (
            <button
              key={category.slug}
              onClick={() => onSelectCategory(category.slug)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-200',
                'hover:shadow-soft hover:border-primary/50',
                isSelected
                  ? 'bg-primary text-primary-foreground border-primary shadow-soft'
                  : 'bg-card border-border text-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="text-sm font-medium whitespace-nowrap">{category.name}</span>
            </button>
          );
        })}
      </div>
      </div>
    </div>
  );
};

export default CategoryPills;
