import { Link } from 'react-router-dom';
import { Building2, Mail, ShieldCheck } from 'lucide-react';

const quickLinks = [
  { label: 'الرئيسية', to: '/' },
  { label: 'كل الإعلانات', to: '/ads' },
  { label: 'من نحن', to: '/about' },
];

const Footer = () => {
  return (
    <footer className="relative overflow-hidden border-t border-border/70 bg-gradient-to-b from-background via-background to-primary/5 py-10">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-16 left-10 h-36 w-36 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-16 right-10 h-36 w-36 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="container relative z-10 grid gap-8 md:grid-cols-3">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
            <Building2 className="h-4 w-4" />
            <span>{import.meta.env.VITE_APP_NAME}</span>
          </div>
          <p className="text-sm leading-7 text-muted-foreground">
            سوق إلكتروني جزائري يساعدك على البيع والشراء بسرعة وأمان داخل جميع الولايات.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-bold text-foreground">روابط سريعة</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {quickLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="transition-colors hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-bold text-foreground">الثقة والتواصل</h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              معاملات آمنة ومجتمع نشط
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              تواصل سريع مع إدارة المنصة
            </p>
          </div>
        </div>
      </div>

      <div className="container relative z-10 mt-8 border-t border-border/70 pt-4">
        <p className="text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {import.meta.env.VITE_APP_NAME}. جميع الحقوق محفوظة.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
