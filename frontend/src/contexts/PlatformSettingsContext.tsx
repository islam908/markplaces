import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { fetchSettingsApi, updateSettingsApi, type ApiPlatformSettings } from '@/services/adminService';

export interface PlatformSettings {
  pledgeText: string;
}

interface PlatformSettingsContextType {
  settings: PlatformSettings;
  loading: boolean;
  updateSettings: (newSettings: Partial<PlatformSettings>) => Promise<void>;
}

const defaultPledgeText = `أتعهد بأن المنتج المعروض مطابق للوصف والصور المرفقة، وأنني المالك الحقيقي له.
كما أتعهد بالتعامل بأمانة وصدق مع المشترين وعدم التلاعب بالأسعار أو المواصفات.`;

const defaultSettings: PlatformSettings = {
  pledgeText: defaultPledgeText,
};

const PlatformSettingsContext = createContext<PlatformSettingsContextType | undefined>(undefined);

export const PlatformSettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<PlatformSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettingsApi()
      .then((data) => {
        setSettings({
          pledgeText: data.pledgeText || defaultSettings.pledgeText,
        });
      })
      .catch(() => {
        // keep defaults
      })
      .finally(() => setLoading(false));
  }, []);

  const updateSettings = async (newSettings: Partial<PlatformSettings>) => {
    await updateSettingsApi({
      pledge_text: newSettings.pledgeText,
    });
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  return (
    <PlatformSettingsContext.Provider value={{ settings, loading, updateSettings }}>
      {children}
    </PlatformSettingsContext.Provider>
  );
};

export const usePlatformSettings = (): PlatformSettingsContextType => {
  const context = useContext(PlatformSettingsContext);
  if (context === undefined) {
    throw new Error('usePlatformSettings must be used within a PlatformSettingsProvider');
  }
  return context;
};

// Helper to format pledge text
export const formatPledgeText = (text: string): string => {
  return text;
};
