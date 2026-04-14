// Mock data for product likes count
export const productLikes: Record<string, number> = {
  'prod1': 24,
  'prod2': 15,
  'prod3': 8,
  'prod4': 12,
  'prod5': 31,
  'prod6': 5,
  'prod7': 18,
  'prod8': 9,
  'prod9': 7,
  'prod10': 14,
  'prod11': 6,
  'prod12': 22,
  'prod13': 11,
  'prod14': 4,
  'prod15': 28,
  'prod16': 3,
};

export const getLikesCount = (productId: string): number => {
  return productLikes[productId] || 0;
};
