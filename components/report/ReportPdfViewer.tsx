"use client";

import { useEffect, useRef, useState } from "react";
import { pdfPageCanvasSize } from "@/lib/reportPdfLayout";

type PdfDoc = {
	numPages: number;
	getPage: (pageNumber: number) => Promise<PdfPage>;
	cleanup: () => Promise<unknown>;
	loadingTask: { destroy: () => Promise<void> };
};

type PdfPage = {
	getViewport: (input: { scale: number }) => { width: number; height: number };
	render: (input: {
		canvas: HTMLCanvasElement;
		viewport: { width: number; height: number };
	}) => { promise: Promise<void> };
};

type LoadingTask = {
	promise: Promise<PdfDoc>;
	destroy: () => Promise<void>;
};

function pageCssWidth(canvas: HTMLCanvasElement, host: HTMLElement): number {
	const wrapWidth = Math.floor(canvas.parentElement?.clientWidth || 0);
	if (wrapWidth >= 2) return wrapWidth;
	const hostWidth = Math.floor(host.clientWidth || 0);
	return hostWidth >= 2 ? hostWidth : 0;
}

export default function ReportPdfViewer({ src }: { src: string }) {
	const hostRef = useRef<HTMLDivElement | null>(null);
	const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
	const [pageCount, setPageCount] = useState(0);

	useEffect(() => {
		const host = hostRef.current;
		if (!host) return;
		let cancelled = false;
		let pdf: PdfDoc | null = null;
		let loadingTask: LoadingTask | null = null;
		const renderedWidth = new Map<number, number>();
		const rendering = new Set<number>();
		let lastHostWidth = 0;

		const releasePdf = () => {
			const doc = pdf;
			const task = loadingTask;
			pdf = null;
			loadingTask = null;
			try {
				void doc?.cleanup();
			} catch {
				// Unmount must not throw if pdf.js is already torn down.
			}
			try {
				void task?.destroy();
			} catch {
				// pdf.js 6 documents have no destroy(); the loading task does.
			}
		};

		const renderPage = async (pageNumber: number, canvas: HTMLCanvasElement) => {
			if (!pdf || cancelled || rendering.has(pageNumber)) return;
			const cssWidth = pageCssWidth(canvas, host);
			if (cssWidth < 2) return;
			if (renderedWidth.get(pageNumber) === cssWidth) return;
			rendering.add(pageNumber);
			try {
				const page = await pdf.getPage(pageNumber);
				if (cancelled) return;
				const laidOutWidth = pageCssWidth(canvas, host);
				if (laidOutWidth < 2) return;
				const base = page.getViewport({ scale: 1 });
				const metrics = pdfPageCanvasSize({
					cssWidth: laidOutWidth,
					pageWidth: base.width,
					pageHeight: base.height,
					devicePixelRatio: window.devicePixelRatio || 1,
				});
				const viewport = page.getViewport({ scale: metrics.scale });
				canvas.width = Math.max(1, Math.floor(viewport.width));
				canvas.height = Math.max(1, Math.floor(viewport.height));
				canvas.style.width = "100%";
				canvas.style.height = "auto";
				if (!canvas.getContext("2d", { alpha: false })) throw new Error("canvas");
				await page.render({ canvas, viewport }).promise;
				if (!cancelled) renderedWidth.set(pageNumber, laidOutWidth);
			} catch (error) {
				console.error("[report-pdf] page render failed", error instanceof Error ? error.name : "Error");
			} finally {
				rendering.delete(pageNumber);
			}
		};

		const renderVisiblePages = () => {
			if (!pdf || cancelled) return;
			for (const wrap of host.querySelectorAll<HTMLElement>("[data-page]")) {
				const canvas = wrap.querySelector("canvas");
				const pageNumber = Number(wrap.dataset.page || "0");
				if (canvas && pageNumber) void renderPage(pageNumber, canvas);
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

		const resizeObserver = new ResizeObserver(() => {
			const width = Math.floor(host.clientWidth || 0);
			if (width < 2 || width === lastHostWidth) return;
			lastHostWidth = width;
			renderedWidth.clear();
			renderVisiblePages();
		});
		resizeObserver.observe(host);

		(async () => {
			try {
				const pdfjs = await import("pdfjs-dist");
				pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
				const response = await fetch(src, { credentials: "same-origin", cache: "no-store" });
				if (!response.ok) throw new Error("pdf");
				const data = new Uint8Array(await response.arrayBuffer());
				loadingTask = pdfjs.getDocument({
					data,
					cMapUrl: "/pdfjs/cmaps/",
					cMapPacked: true,
					standardFontDataUrl: "/pdfjs/standard_fonts/",
					wasmUrl: "/pdfjs/wasm/",
					iccUrl: "/pdfjs/iccs/",
				}) as unknown as LoadingTask;
				pdf = await loadingTask.promise;
				if (cancelled) {
					releasePdf();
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
				requestAnimationFrame(() => {
					requestAnimationFrame(() => {
						renderVisiblePages();
					});
				});
			} catch (error) {
				console.error("[report-pdf] load failed", error instanceof Error ? error.name : "Error");
				if (!cancelled) setStatus("error");
			}
		})();

		return () => {
			cancelled = true;
			observer.disconnect();
			resizeObserver.disconnect();
			releasePdf();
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
