
import { Footer } from '@/components/layouts/footer';
import { Header } from '@/components/layouts/header';
import { getUserSession } from '@/lib/auth.actions';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) { 

  const { user } = await getUserSession();
  

  return (
     <div className="flex min-h-screen w-full flex-col">
      <Header user={user} />
      <main className="flex flex-1 flex-col gap-4 md:gap-8 ">
        {children}
      </main>
      <Footer />
    </div>
  );
}