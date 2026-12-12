"use client";

import { useEffect } from "react";

export default function PwaRegister() {
	useEffect(() => {
		if (typeof window === "undefined") return;
		if (!("serviceWorker" in navigator)) return;

		const registerSw = () => {
			navigator.serviceWorker.register("/sw.js").catch(() => {
				// Abaikan jika gagal mendaftar pada konteks tertentu
			});
		};

		if (document.readyState === "complete") {
			registerSw();
			return;
		}

		window.addEventListener("load", registerSw, { once: true });
		return () => {
			window.removeEventListener("load", registerSw);
		};
	}, []);

	return null;
}
