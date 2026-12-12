const CACHE_NAME = "duitgue-pwa-v1";
const STATIC_ASSETS = [
	"/",
	"/manifest.webmanifest",
	"/icon-192.png",
	"/icon-512.png"
];

self.addEventListener("install", (event) => {
	event.waitUntil(
		caches
			.open(CACHE_NAME)
			.then((cache) => cache.addAll(STATIC_ASSETS))
			.catch(() => undefined)
	);
	self.skipWaiting();
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(
					keys
						.filter((key) => key !== CACHE_NAME)
						.map((key) => caches.delete(key))
				)
			)
	);
	self.clients.claim();
});

self.addEventListener("fetch", (event) => {
	const { request } = event;
	if (request.method !== "GET") return;

	const url = new URL(request.url);
	if (url.origin !== self.location.origin) return;

	// Navigasi halaman: utamakan jaringan agar update terbaru masuk, fallback ke cache saat offline
	if (request.mode === "navigate") {
		event.respondWith(
			fetch(request)
				.then((response) => {
					const copy = response.clone();
					caches
						.open(CACHE_NAME)
						.then((cache) => cache.put(request, copy));
					return response;
				})
				.catch(async () => {
					const cachedPage = await caches.match(request);
					return cachedPage || caches.match("/");
				})
		);
		return;
	}

	// Aset statis Next.js & file lokal: cache-first dengan update latar belakang
	if (
		url.pathname.startsWith("/_next/static/") ||
		/\.(png|jpg|jpeg|webp|svg|ico|css|js|woff2?)$/i.test(url.pathname)
	) {
		event.respondWith(
			caches.match(request).then((cached) => {
				const networkFetch = fetch(request)
					.then((response) => {
						if (response && response.ok) {
							const copy = response.clone();
							caches
								.open(CACHE_NAME)
								.then((cache) => cache.put(request, copy));
						}
						return response;
					})
					.catch(() => cached);

				return cached || networkFetch;
			})
		);
	}
});
