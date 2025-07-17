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
    <div className="flex h-screen bg-gray-50">
      {/* <DashboardSidebar user={user} /> */}
      <main className="flex-1 overflow-y-auto p-8">
        {/* <DashboardHeader user={user} /> */}
        {children}
      </main>
    </div>
  );
}