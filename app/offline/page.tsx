export default function OfflinePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-3 p-6 text-center bg-slate-50 dark:bg-oja-bg-dark">
      <div className="w-12 h-12 rounded-2xl bg-oja-teal text-white flex items-center justify-center font-black text-2xl">O</div>
      <h1 className="text-xl font-black text-slate-900 dark:text-white">You&apos;re offline</h1>
      <p className="text-sm text-slate-500 max-w-xs">Oja needs a connection to show live requests and earnings. Reconnect and try again.</p>
    </main>
  );
}
