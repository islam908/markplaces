export const saudiCities = [
  { id: 'riyadh', name: 'الرياض' },
  { id: 'jeddah', name: 'جدة' },
  { id: 'mecca', name: 'مكة المكرمة' },
  { id: 'dammam', name: 'الدمام' },
  { id: 'khobar', name: 'الخبر' },
  { id: 'abha', name: 'أبها' },
  { id: 'tabuk', name: 'تبوك' },
  { id: 'hail', name: 'حائل' },
  { id: 'jazan', name: 'جازان' },
  { id: 'medina', name: 'الولاية المنورة' },
  { id: 'taif', name: 'الطائف' },
  { id: 'qatif', name: 'القطيف' },
  { id: 'buraidah', name: 'بريدة' },
  { id: 'khamis', name: 'خميس مشيط' },
  { id: 'najran', name: 'نجران' },
];

export const getCityName = (cityId: string) => 
  saudiCities.find(c => c.id === cityId)?.name || cityId;
