import { makeHandler } from '@/lib/bff';

const handler = makeHandler({
  portal: 'worker',
  roles: ['worker'],
  wrongPortal: (role) => (role === 'buyer' ? 'This is a customer account. Please sign in on the Oja marketplace.' : 'This account cannot sign in here.'),
});

export const dynamic = 'force-dynamic';
export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
