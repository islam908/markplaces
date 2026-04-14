import { useState, useEffect } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { fetchCitiesApi, type ApiCity } from '@/services/productsService';
import { MapPin } from 'lucide-react';

interface CityFilterProps {
  selectedCity: string | null;
  onSelectCity: (city: string | null) => void;
}

const CityFilter = ({ selectedCity, onSelectCity }: CityFilterProps) => {
  const [cities, setCities] = useState<ApiCity[]>([]);

  useEffect(() => {
    fetchCitiesApi().then(setCities).catch(() => {});
  }, []);

  return (
    <div className="flex items-center gap-2">
      <MapPin className="h-4 w-4 text-muted-foreground" />
      <Select
        value={selectedCity || 'all'}
        onValueChange={(value) => onSelectCity(value === 'all' ? null : value)}
      >
        <SelectTrigger className="w-[180px] bg-background">
          <SelectValue placeholder="كل المدن" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">كل المدن</SelectItem>
          {cities.map((city) => (
            <SelectItem key={city.slug} value={city.slug}>
              {city.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default CityFilter;
