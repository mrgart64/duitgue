import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: "Duit.Gue - Manajemen & Analisis Keuangan",
		short_name: "Duit.Gue",
		description:
			"Catat keuangan harian dengan aplikasi Duit.Gue secara gratis dan tanpa iklan.",
		start_url: "/",
		scope: "/",
		display: "standalone",
		orientation: "portrait",
		background_color: "#ffffff",
		theme_color: "#1e3a8a",
		icons: [
			{
				src: "/icon-192.png",
				sizes: "192x192",
				type: "image/png"
			},
			{
				src: "/icon-512.png",
				sizes: "512x512",
				type: "image/png"
			},
			{
				src: "/icon-512.png",
				sizes: "512x512",
				type: "image/png",
				purpose: "maskable"
			}
		]
	};
}
