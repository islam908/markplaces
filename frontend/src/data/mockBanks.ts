export interface BankAccount {
  id: string;
  bankName: string;
  beneficiaryName: string;
  iban: string;
  accountNumber?: string;
  logo: string; // emoji or image URL
  isActive: boolean;
  createdAt: string;
}

// Initial bank accounts - this acts as our "database"
let bankAccounts: BankAccount[] = [
  {
    id: 'bank1',
    bankName: 'مصرف الراجحي',
    beneficiaryName: 'مؤسسة Marktplace التجارية',
    iban: 'SA03 8000 0000 6080 1016 7519',
    accountNumber: '608010167519',
    logo: '🏦',
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'bank2',
    bankName: 'البنك الأهلي السعودي',
    beneficiaryName: 'مؤسسة Marktplace التجارية',
    iban: 'SA44 1000 0012 3456 7890 1234',
    accountNumber: '0012345678901234',
    logo: '🏛️',
    isActive: true,
    createdAt: '2024-01-01',
  },
];

// Getters
export const getBankAccounts = (): BankAccount[] => [...bankAccounts];

export const getActiveBankAccounts = (): BankAccount[] => 
  bankAccounts.filter(bank => bank.isActive);

export const getBankById = (id: string): BankAccount | undefined => 
  bankAccounts.find(bank => bank.id === id);

// Mutators (for admin)
export const addBankAccount = (bank: Omit<BankAccount, 'id' | 'createdAt'>): BankAccount => {
  const newBank: BankAccount = {
    ...bank,
    id: `bank${Date.now()}`,
    createdAt: new Date().toISOString().split('T')[0],
  };
  bankAccounts = [...bankAccounts, newBank];
  return newBank;
};

export const updateBankAccount = (id: string, updates: Partial<BankAccount>): BankAccount | null => {
  const index = bankAccounts.findIndex(bank => bank.id === id);
  if (index === -1) return null;
  
  bankAccounts = bankAccounts.map(bank => 
    bank.id === id ? { ...bank, ...updates } : bank
  );
  return bankAccounts[index];
};

export const deleteBankAccount = (id: string): boolean => {
  const initialLength = bankAccounts.length;
  bankAccounts = bankAccounts.filter(bank => bank.id !== id);
  return bankAccounts.length < initialLength;
};

export const toggleBankStatus = (id: string): BankAccount | null => {
  const bank = bankAccounts.find(b => b.id === id);
  if (!bank) return null;
  
  return updateBankAccount(id, { isActive: !bank.isActive });
};

// Available bank logos (presets)
export const bankLogoPresets = [
  { id: 'rajhi', name: 'الراجحي', logo: '🏦' },
  { id: 'ahli', name: 'الأهلي', logo: '🏛️' },
  { id: 'riyadh', name: 'الرياض', logo: '🏢' },
  { id: 'bilad', name: 'البلاد', logo: '🏤' },
  { id: 'inma', name: 'الإنماء', logo: '🏣' },
  { id: 'other', name: 'أخرى', logo: '💳' },
];
