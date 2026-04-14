 import { Product } from './mockData';
 
 export type DeleteReason = 'sold_platform' | 'sold_external' | 'changed_mind' | 'other';
 
 export interface DeletionLog {
   id: string;
   productId: string;
   productTitle: string;
   productPrice: number;
   sellerId: string;
   sellerName: string;
   reason: DeleteReason;
   deletedAt: string;
 }
 
 export const getReasonLabel = (reason: DeleteReason): string => {
   const labels: Record<DeleteReason, string> = {
     sold_platform: 'تم البيع عبر Marktplace',
     sold_external: 'تم البيع خارج الموقع',
     changed_mind: 'تراجع عن البيع',
     other: 'سبب آخر',
   };
   return labels[reason];
 };
 
 // Pre-filled mock deletion logs for demonstration
 export const initialDeletionLogs: DeletionLog[] = [
   {
     id: 'del-1',
     productId: 'prod-101',
     productTitle: 'طاولة طعام خشبية',
     productPrice: 1500,
     sellerId: 'user-1',
     sellerName: 'أحمد المالكي',
     reason: 'sold_platform',
     deletedAt: '2024-01-15T10:30:00Z',
   },
   {
     id: 'del-2',
     productId: 'prod-102',
     productTitle: 'كنب جلد أصلي',
     productPrice: 3500,
     sellerId: 'user-2',
     sellerName: 'سارة العتيبي',
     reason: 'sold_external',
     deletedAt: '2024-01-14T14:20:00Z',
   },
   {
     id: 'del-3',
     productId: 'prod-103',
     productTitle: 'سرير أطفال',
     productPrice: 800,
     sellerId: 'user-3',
     sellerName: 'محمد القحطاني',
     reason: 'sold_platform',
     deletedAt: '2024-01-13T09:15:00Z',
   },
   {
     id: 'del-4',
     productId: 'prod-104',
     productTitle: 'مكتب زاوية',
     productPrice: 1200,
     sellerId: 'user-1',
     sellerName: 'أحمد المالكي',
     reason: 'changed_mind',
     deletedAt: '2024-01-12T16:45:00Z',
   },
   {
     id: 'del-5',
     productId: 'prod-105',
     productTitle: 'خزانة ملابس كبيرة',
     productPrice: 2200,
     sellerId: 'user-4',
     sellerName: 'فاطمة الحربي',
     reason: 'sold_external',
     deletedAt: '2024-01-11T11:00:00Z',
   },
   {
     id: 'del-6',
     productId: 'prod-106',
     productTitle: 'طقم جلسة عربية',
     productPrice: 4500,
     sellerId: 'user-2',
     sellerName: 'سارة العتيبي',
     reason: 'sold_platform',
     deletedAt: '2024-01-10T08:30:00Z',
   },
   {
     id: 'del-7',
     productId: 'prod-107',
     productTitle: 'ثلاجة سامسونج',
     productPrice: 2800,
     sellerId: 'user-5',
     sellerName: 'خالد الشمري',
     reason: 'other',
     deletedAt: '2024-01-09T13:20:00Z',
   },
   {
     id: 'del-8',
     productId: 'prod-108',
     productTitle: 'غسالة أوتوماتيك',
     productPrice: 1800,
     sellerId: 'user-3',
     sellerName: 'محمد القحطاني',
     reason: 'sold_external',
     deletedAt: '2024-01-08T15:40:00Z',
   },
   {
     id: 'del-9',
     productId: 'prod-109',
     productTitle: 'مكيف سبليت',
     productPrice: 2000,
     sellerId: 'user-1',
     sellerName: 'أحمد المالكي',
     reason: 'sold_platform',
     deletedAt: '2024-01-07T10:10:00Z',
   },
   {
     id: 'del-10',
     productId: 'prod-110',
     productTitle: 'تسريحة مع مرآة',
     productPrice: 950,
     sellerId: 'user-4',
     sellerName: 'فاطمة الحربي',
     reason: 'changed_mind',
     deletedAt: '2024-01-06T17:00:00Z',
   },
 ];