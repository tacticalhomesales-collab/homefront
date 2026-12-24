"use client";

import { useEffect, useRef, useState } from "react";

type PdfDoc = {
	numPages: number;
	getPage: (pageNumber: number) => Promise<PdfPage>;
	destroy: () => Promise<void>;
};

type PdfPage = {
	getViewport: (input: { scale: number }) => { width: number; height: number };
	render: (input: {
		canvasContext: CanvasRenderingContext2D;
		viewport: { width: number; height: number };
	}) => { promise: Promise<void> };
};

export default function ReportPdfViewer({ src }: { src: string }) {
	const hostRef = useRef<HTMLDivElement | null>(null);
	const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
	const [pageCount, setPageCount] = useState(0);

	useEffect(() => {
		const host = hostRef.current;
		if (!host) return;
		let cancelled = false;
		let pdf: PdfDoc | null = null;
		const rendered = new Set<number>();
		const rendering = new Set<number>();

		const renderPage = async (pageNumber: number, canvas: HTMLCanvasElement) => {
			if (!pdf || cancelled || rendered.has(pageNumber) || rendering.has(pageNumber)) return;
			rendering.add(pageNumber);
			try {
				const page = await pdf.getPage(pageNumber);
				if (cancelled) return;
				const cssWidth = Math.max(1, Math.floor(canvas.parentElement?.clientWidth || host.clientWidth || 320));
				const base = page.getViewport({ scale: 1 });
				const outputScale = Math.min(window.devicePixelRatio || 1, 2);
				const viewport = page.getViewport({ scale: (cssWidth / base.width) * outputScale });
				canvas.width = Math.floor(viewport.width);
				canvas.height = Math.floor(viewport.height);
				canvas.style.width = `${cssWidth}px`;
				canvas.style.height = `${Math.floor(viewport.height / outputScale)}px`;
				const context = canvas.getContext("2d", { alpha: false });
				if (!context) throw new Error("canvas");
				await page.render({ canvasContext: context, viewport }).promise;
				if (!cancelled) rendered.add(pageNumber);
			} catch (error) {
				console.error("[report-pdf] page render failed", error instanceof Error ? error.name : "Error");
			} finally {
				rendering.delete(pageNumber);
			}
		};

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					const canvas = entry.target.querySelector("canvas");
					const pageNumber = Number((entry.target as HTMLElement).dataset.page || "0");
					if (canvas && pageNumber) void renderPage(pageNumber, canvas);
				}
			},
			{ rootMargin: "600px 0px" },
		);

		(async () => {
			try {
				const pdfjs = await import("pdfjs-dist");
				pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
				const response = await fetch(src, { credentials: "same-origin", cache: "no-store" });
				if (!response.ok) throw new Error("pdf");
				const data = new Uint8Array(await response.arrayBuffer());
				const loadingTask = pdfjs.getDocument({
					data,
					cMapUrl: "/pdfjs/cmaps/",
					cMapPacked: true,
					standardFontDataUrl: "/pdfjs/standard_fonts/",
					wasmUrl: "/pdfjs/wasm/",
					iccUrl: "/pdfjs/iccs/",
				});
				pdf = (await loadingTask.promise) as unknown as PdfDoc;
				if (cancelled) {
					await pdf.destroy();
					return;
				}
				host.replaceChildren();
				for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
					const page = await pdf.getPage(pageNumber);
					const viewport = page.getViewport({ scale: 1 });
					const wrap = document.createElement("div");
					wrap.dataset.page = String(pageNumber);
					wrap.className = "bg-white";
					wrap.style.aspectRatio = `${viewport.width} / ${viewport.height}`;
					const canvas = document.createElement("canvas");
					canvas.dataset.page = String(pageNumber);
					canvas.setAttribute("aria-label", `Market analysis page ${pageNumber}`);
					canvas.className = "block h-auto w-full";
					wrap.appendChild(canvas);
					host.appendChild(wrap);
					observer.observe(wrap);
				}
				setPageCount(pdf.numPages);
				setStatus("ready");
				const first = host.querySelector("canvas");
				if (first) void renderPage(1, first);
			} catch (error) {
				console.error("[report-pdf] load failed", error instanceof Error ? error.name : "Error");
				if (!cancelled) setStatus("error");
			}
		})();

		return () => {
			cancelled = true;
			observer.disconnect();
			void pdf?.destroy();
		};
	}, [src]);

	return (
		<section className="overflow-hidden rounded-2xl border border-[#2b4568] bg-[#172840]">
			{status === "loading" ? (
				<p className="px-4 py-10 text-center text-sm text-slate-200">Loading your market analysis…</p>
			) : null}
			{status === "error" ? (
				<p className="px-4 py-10 text-center text-sm text-slate-200">
					The report pages could not be shown here. Use Download PDF below.
				</p>
			) : null}
			<div ref={hostRef} className={status === "ready" ? "flex flex-col gap-2 bg-[#101c2e] p-2" : "hidden"} />
			{status === "ready" && pageCount > 0 ? (
				<p className="px-4 py-2 text-center text-xs text-slate-300">{pageCount} pages</p>
			) : null}
		</section>
	);
}
