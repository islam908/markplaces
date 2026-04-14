import { AlertTriangle } from 'lucide-react';

const ChatSafetyBanner = () => {
  return (
    <div className="bg-warning/20 border-b border-warning/30 px-4 py-3">
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0" />
        <p className="text-sm text-foreground">
          <span className="font-semibold">تنبيه أمني:</span> لا تقم بتحويل أي مبالغ قبل معاينة الأثاث. افحص السلعة جيداً عند الاستلام.
        </p>
      </div>
    </div>
  );
};

export default ChatSafetyBanner;
