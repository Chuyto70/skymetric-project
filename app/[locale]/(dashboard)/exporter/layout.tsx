import { Footer } from '@/components/layouts/footer';
import { Header } from '@/components/layouts/header';
import { getUserSession } from '@/lib/auth.actions';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const { isAuthenticated } = await getUserSession();
    console.log("isAuthenticated", isAuthenticated);
    
  if (!isAuthenticated) {
    redirect('/login');
  }

  return (
     <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        {children}
      </main>
      <Footer />
    </div>
  );
}