import Layout from '@/components/layout/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GraduationCap, Users } from 'lucide-react';

const students = [
  {
    name: 'بلقري بدر الدين',
    image: '/badro.png',
    role: 'طالب اعلام الي ',
  },
  {
    name: 'بن زغيبة محمد',
    image: '/mohamed.png',
    role: 'طالب  اعلام الي',
  },
];

const About = () => {
  return (
    <Layout>
      <section className="relative overflow-hidden py-16">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background" />
        <div className="container relative z-10">
          <div className="mx-auto max-w-3xl text-center mb-10">
            <Badge className="mb-4 bg-primary/10 text-primary hover:bg-primary/15">عن الفريق</Badge>
            <h1 className="text-3xl md:text-5xl font-bold mb-4">من نحن</h1>
            <p className="text-muted-foreground text-base md:text-lg leading-8">
              هذه الصفحة مخصّصة للتعريف بطلاب المشروع الذين ساهموا في تطوير المنصّة.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {students.map((student) => (
              <Card
                key={student.name}
                className="group overflow-hidden border-primary/10 bg-card/90 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-soft-lg"
              >
                <div className="relative h-80 overflow-hidden bg-muted">
                  <img
                    src={student.image}
                    alt={student.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent p-4">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs text-white backdrop-blur">
                      <Users className="h-3.5 w-3.5" />
                      فريق المشروع
                    </div>
                  </div>
                </div>

                <CardContent className="pt-6 text-center">
                  <h2 className="text-2xl font-bold mb-2">{student.name}</h2>
                  <p className="text-sm text-muted-foreground mb-4">{student.role}</p>
                  <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm text-primary">
                    <GraduationCap className="h-4 w-4" />
                    طالب مساهم في المنصة
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default About;
