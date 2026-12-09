import { redirect } from 'next/navigation';

// Signed-out visitors get the sign-in screen from AuthProvider; signed-in workers belong on the dashboard.
export default function Page() {
  redirect('/');
}
