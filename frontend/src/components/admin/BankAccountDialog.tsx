import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ApiBankAccount } from '@/services/adminService';
import { cn } from '@/lib/utils';

const bankLogoPresets = [
  { id: 'rajhi', name: 'الراجحي', logo: '🏦' },
  { id: 'ahli', name: 'الأهلي', logo: '🏛️' },
  { id: 'riyadh', name: 'الرياض', logo: '🏢' },
  { id: 'bilad', name: 'البلاد', logo: '🏤' },
  { id: 'inma', name: 'الإنماء', logo: '🏣' },
  { id: 'other', name: 'أخرى', logo: '💳' },
];

interface BankAccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bank?: ApiBankAccount | null;
  onSave: (data: Omit<ApiBankAccount, 'id' | 'createdAt'>) => void;
}

const BankAccountDialog = ({
  open,
  onOpenChange,
  bank,
  onSave,
}: BankAccountDialogProps) => {
  const [formData, setFormData] = useState({
    bankName: '',
    beneficiaryName: 'مؤسسة Marktplace التجارية',
    iban: '',
    accountNumber: '',
    logo: '🏦',
    isActive: true,
  });

  useEffect(() => {
    if (bank) {
      setFormData({
        bankName: bank.bankName,
        beneficiaryName: bank.beneficiaryName,
        iban: bank.iban,
        accountNumber: bank.accountNumber || '',
        logo: bank.logo,
        isActive: bank.isActive,
      });
    } else {
      setFormData({
        bankName: '',
        beneficiaryName: 'مؤسسة Marktplace التجارية',
        iban: '',
        accountNumber: '',
        logo: '🏦',
        isActive: true,
      });
    }
  }, [bank, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onOpenChange(false);
  };

  const isEditing = !!bank;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'تعديل الحساب البنكي' : 'إضافة حساب بنكي جديد'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Bank Logo Selection */}
          <div className="space-y-2">
            <Label>شعار البنك</Label>
            <div className="flex flex-wrap gap-2">
              {bankLogoPresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, logo: preset.logo }))}
                  className={cn(
                    'w-12 h-12 rounded-lg border-2 flex items-center justify-center text-2xl transition-all',
                    formData.logo === preset.logo
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50'
                  )}
                  title={preset.name}
                >
                  {preset.logo}
                </button>
              ))}
            </div>
          </div>

          {/* Bank Name */}
          <div className="space-y-2">
            <Label htmlFor="bankName">اسم البنك *</Label>
            <Input
              id="bankName"
              value={formData.bankName}
              onChange={(e) => setFormData(prev => ({ ...prev, bankName: e.target.value }))}
              placeholder="مثال: مصرف الراجحي"
              required
            />
          </div>

          {/* Beneficiary Name */}
          <div className="space-y-2">
            <Label htmlFor="beneficiaryName">اسم المستفيد / المؤسسة *</Label>
            <Input
              id="beneficiaryName"
              value={formData.beneficiaryName}
              onChange={(e) => setFormData(prev => ({ ...prev, beneficiaryName: e.target.value }))}
              placeholder="مثال: مؤسسة Marktplace التجارية"
              required
            />
          </div>

          {/* IBAN */}
          <div className="space-y-2">
            <Label htmlFor="iban">رقم الآيبان (IBAN) *</Label>
            <Input
              id="iban"
              value={formData.iban}
              onChange={(e) => setFormData(prev => ({ ...prev, iban: e.target.value }))}
              placeholder="SA00 0000 0000 0000 0000 0000"
              dir="ltr"
              className="text-left font-mono"
              required
            />
          </div>

          {/* Account Number (Optional) */}
          <div className="space-y-2">
            <Label htmlFor="accountNumber">رقم الحساب (اختياري)</Label>
            <Input
              id="accountNumber"
              value={formData.accountNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, accountNumber: e.target.value }))}
              placeholder="رقم الحساب البنكي"
              dir="ltr"
              className="text-left font-mono"
            />
          </div>

          {/* Active Status */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div>
              <Label htmlFor="isActive" className="cursor-pointer">الحالة</Label>
              <p className="text-xs text-muted-foreground">
                {formData.isActive ? 'الحساب مفعّل ويظهر للمستخدمين' : 'الحساب معطّل ولا يظهر للمستخدمين'}
              </p>
            </div>
            <Switch
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              إلغاء
            </Button>
            <Button type="submit">
              {isEditing ? 'حفظ التغييرات' : 'إضافة الحساب'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BankAccountDialog;
