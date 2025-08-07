
import { Footer } from '@/components/layouts/footer';
import { Header } from '@/components/layouts/header';
import { getUserSession } from '@/lib/auth.actions';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const { isAuthenticated, user } = await getUserSession();
  console.log("DASHBOARD LAYOUT", isAuthenticated );
      
  if (!isAuthenticated) {
    redirect('/login');
  }

  return (
     <div className="flex min-h-screen w-full flex-col bg-red-500">
      <Header user={user} />
      <main className="flex flex-1 flex-col gap-4 md:gap-8 ">
        {children}
      </main>
      <Footer />
    </div>
  );
}