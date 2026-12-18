import { redirect } from 'next/navigation';
import { signIn, signOut, auth } from './auth';
import { getCloudflareContext } from '@opennextjs/cloudflare';

async function updateName(formData) {
  'use server';
  const session = await auth();
  if (!session?.user?.id) {
    return;
  }
  const name = formData.get('name');
  if (!name) {
    return;
  }

  const { env } = await getCloudflareContext();
  const query = `UPDATE users SET name = ? WHERE id = ?`;
  await env.DB.prepare(query).bind(name, session.user.id).run();
  redirect('/');
}

export default async function Home() {
  const session = await auth();
  return (
    <main className="flex items-center justify-center min-h-screen bg-background">
      <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-center">{session ? 'User Profile' : 'Login'}</h2>
          <p className="text-center text-gray-500 dark:text-gray-400">
            {session ? 'Manage your account' : 'Welcome to the auth-js-d1-example demo'}
          </p>
        </div>
        <div className="mt-6">
          {session ? (
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                  {session.user?.name?.[0] || 'U'}
                </div>
                <div>
                  <p className="font-medium">{session.user?.name || 'No name set'}</p>
                  <p className="text-sm text-gray-500">{session.user?.email}</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium">User ID: {session.user?.id}</p>
              </div>
              <form action={updateName} className="space-y-2">
                <label htmlFor="name" className="block text-sm font-medium">Update Name</label>
                <input
                  id="name"
                  name="name"
                  placeholder="Enter new name"
                  className="w-full px-3 py-2 border rounded-md"
                />
                <button type="submit" className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                  Update Name
                </button>
              </form>
            </div>
          ) : (
            <form
              action={async (formData) => {
                'use server';
                await signIn('resend', { email: formData.get('email') });
              }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect="off"
                  required
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700" type="submit">
                Sign in with Resend
              </button>
            </form>
          )}
        </div>
        {session && (
          <div className="mt-4">
            <form
              action={async () => {
                'use server';
                await signOut();
                Response.redirect('/');
              }}
            >
              <button type="submit" className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                Sign out
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
