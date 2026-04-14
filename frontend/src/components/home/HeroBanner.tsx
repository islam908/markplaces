import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ShoppingBag, TrendingUp, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const HeroBanner = () => {
  const { isAuthenticated } = useAuth();

  return (
    <section className="relative overflow-hidden py-16 md:py-24 min-h-[280px] md:min-h-[400px] bg-gradient-to-br from-primary via-blue-600 to-blue-800">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/3 rounded-full blur-3xl" />
      </div>

      <div className="container relative z-10">
        <div className="flex flex-col items-center text-center gap-6 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-white text-sm font-medium border border-white/20">
            <ShoppingBag className="h-4 w-4" />
            <span>أكبر سوق إلكتروني في الجزائر</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
            <span className="text-white drop-shadow-lg">بيع واشتري</span>
            <br />
            <span className="text-blue-100 drop-shadow-lg">كل شيء في الجزائر</span>
          </h1>

          <p className="text-lg text-white/90 max-w-lg drop-shadow-md">
            آلاف الإعلانات الجديدة يومياً. إلكترونيات، سيارات، عقارات، ملابس وأكثر. بيع واشترِ بكل سهولة وأمان.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild size="lg" className="gap-2 bg-white text-primary hover:bg-white/90 shadow-lg">
              <Link to={isAuthenticated ? "/add-product" : "/login"}>
                <span>أضف إعلانك مجاناً</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="border-white/40 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 hover:text-white">
              <Link to="/#products">تصفح الإعلانات</Link>
            </Button>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap justify-center gap-6 mt-4 text-white/70 text-sm">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span>تعاملات آمنة</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              <span>آلاف الإعلانات</span>
            </div>
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              <span>جميع الولايات</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
