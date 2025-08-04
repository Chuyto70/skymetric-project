import { Footer } from '@/components/layouts/footer';
import { getUserSession } from '@/lib/auth.actions';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const { isAuthenticated } = await getUserSession();
    
  if (!isAuthenticated) {
    redirect('/login');
  }

  return (
     <div className="flex h-full flex-1 w-full flex-col">
      <main className="flex flex-1 flex-col gap-4 px-4 md:gap-8 md:px-8">
        {children}
      </main>
      <Footer />
    </div>
  );
}