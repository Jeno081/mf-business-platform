export async function GET() {
  // Compatibilité avec les premières versions de l’abonnement admin.
  // Le worker PWA + Firebase est désormais /sw.js.
  return new Response("importScripts('/sw.js');\n", {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Service-Worker-Allowed': '/',
      'Cache-Control': 'no-store',
    },
  });
}
