import { cn } from '@shared/lib';
import { Footer } from '@widgets/Footer';
import { Header } from '@widgets/Header';
import { Outlet } from 'react-router';
import { AuthProvider } from '../contexts';

export const RootLayout = ({ className, ...props }) => {
  return (
    <AuthProvider>
      <div className='flex flex-col min-h-screen'>
        <Header />
        <main className={cn('flex flex-col h-full overflow-x-hidden', className)} {...props}>
          <Outlet />
        </main>
        <Footer className='mt-auto' />
      </div>
    </AuthProvider>
  )
}
