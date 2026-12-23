"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { trackGa4Event } from "@/lib/contactTracking";
import {
	SAMPLE_CMA_COVER_THUMB,
	SAMPLE_CMA_COVER_THUMB_HEIGHT,
	SAMPLE_CMA_COVER_THUMB_WIDTH,
	SAMPLE_CMA_DOWNLOAD_EVENT,
	SAMPLE_CMA_DOWNLOAD_LABEL,
	SAMPLE_CMA_GET_REPORT_LABEL,
	SAMPLE_CMA_HEADING,
	SAMPLE_CMA_NOTE,
	SAMPLE_CMA_PAGES,
	SAMPLE_CMA_PAGE_HEIGHT,
	SAMPLE_CMA_PAGE_WIDTH,
	SAMPLE_CMA_PDF_HREF,
	SAMPLE_CMA_VIEW_EVENT,
	SELLER_ADDRESS_FIELD_ID,
} from "@/lib/sampleCma";

const OPEN_CLASS = "hf-sample-cma-open";

function pageAt(index: number) {
	return SAMPLE_CMA_PAGES[index] ?? SAMPLE_CMA_PAGES[0];
}

export default function SampleCmaDemo() {
	const [openIndex, setOpenIndex] = useState<number | null>(null);
	const touchStartX = useRef<number | null>(null);
	const closeButton = useRef<HTMLButtonElement>(null);
	const open = openIndex !== null;
	const current = open ? pageAt(openIndex) : null;

	const closeViewer = useCallback(() => setOpenIndex(null), []);

	const openViewer = useCallback((index: number) => {
		setOpenIndex(index);
		trackGa4Event(SAMPLE_CMA_VIEW_EVENT, { page: index + 1 });
	}, []);

	const showPage = useCallback((index: number) => {
		const last = SAMPLE_CMA_PAGES.length - 1;
		const next = Math.min(last, Math.max(0, index));
		setOpenIndex(next);
	}, []);

	useEffect(() => {
		if (!open) {
			document.body.classList.remove(OPEN_CLASS);
			return;
		}
		document.body.classList.add(OPEN_CLASS);
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		closeButton.current?.focus();
		function onKey(event: KeyboardEvent) {
			if (event.key === "Escape") {
				event.preventDefault();
				closeViewer();
			} else if (event.key === "ArrowRight" && openIndex !== null) {
				event.preventDefault();
				showPage(openIndex + 1);
			} else if (event.key === "ArrowLeft" && openIndex !== null) {
				event.preventDefault();
				showPage(openIndex - 1);
			}
		}
		window.addEventListener("keydown", onKey);
		return () => {
			document.body.classList.remove(OPEN_CLASS);
			document.body.style.overflow = previousOverflow;
			window.removeEventListener("keydown", onKey);
		};
	}, [open, openIndex, closeViewer, showPage]);

	function scrollToAddress() {
		const field = document.getElementById(SELLER_ADDRESS_FIELD_ID);
		field?.scrollIntoView({ behavior: "smooth", block: "center" });
		if (field instanceof HTMLElement) field.focus();
	}

	return (
		<section className="mt-4 rounded-[18px] border border-[#2b4568] bg-[#172840] p-4 text-white" data-hf-sample-cma="">
			<h2 className="text-[20px] font-extrabold leading-tight text-white">{SAMPLE_CMA_HEADING}</h2>
			<p className="mt-1 text-[13px] leading-snug text-slate-400">{SAMPLE_CMA_NOTE}</p>

			<button
				type="button"
				onClick={() => openViewer(0)}
				className="mt-3 block w-full overflow-hidden rounded-[12px] border border-[#2b4568] bg-[#101c2e] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
			>
				<Image
					src={SAMPLE_CMA_COVER_THUMB}
					alt={SAMPLE_CMA_PAGES[0]?.alt || "Sample market analysis page 1: Cover"}
					width={SAMPLE_CMA_COVER_THUMB_WIDTH}
					height={SAMPLE_CMA_COVER_THUMB_HEIGHT}
					loading="lazy"
					sizes="(min-width: 640px) 280px, 70vw"
					className="mx-auto h-auto w-[min(100%,132px)]"
				/>
			</button>

			<div className="mt-3 -mx-1 flex gap-2 overflow-x-auto px-1 pb-2 pr-40" data-hf-sample-cma-strip="">
				{SAMPLE_CMA_PAGES.map((page, index) => (
					<button
						key={page.src}
						type="button"
						onClick={() => openViewer(index)}
						className="w-[88px] shrink-0 overflow-hidden rounded-[10px] border border-[#2b4568] bg-[#101c2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
					>
						<Image
							src={page.page === 1 ? SAMPLE_CMA_COVER_THUMB : page.src}
							alt={page.alt}
							width={page.page === 1 ? SAMPLE_CMA_COVER_THUMB_WIDTH : SAMPLE_CMA_PAGE_WIDTH}
							height={page.page === 1 ? SAMPLE_CMA_COVER_THUMB_HEIGHT : SAMPLE_CMA_PAGE_HEIGHT}
							loading="lazy"
							sizes="88px"
							className="h-auto w-full"
						/>
						<span className="block truncate px-1 py-1 text-center text-[10px] font-bold leading-tight text-[#94b8db]">
							{page.page}
						</span>
					</button>
				))}
			</div>

			<a
				href={SAMPLE_CMA_PDF_HREF}
				download
				onClick={() => trackGa4Event(SAMPLE_CMA_DOWNLOAD_EVENT)}
				className="mt-1 inline-flex min-h-11 items-center text-[14px] font-bold text-[#38bdf8] underline underline-offset-2"
			>
				{SAMPLE_CMA_DOWNLOAD_LABEL}
			</a>

			<button
				type="button"
				onClick={scrollToAddress}
				className="mt-3 flex h-11 w-full items-center justify-center rounded-[12px] border border-[#fbbf24] bg-[#fbbf24]/15 px-4 text-[14px] font-extrabold text-[#fbbf24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbbf24]"
			>
				{SAMPLE_CMA_GET_REPORT_LABEL}
			</button>

			{open && current ? (
				<div
					className="fixed inset-0 z-[80] flex flex-col bg-[#101c2e]"
					role="dialog"
					aria-modal="true"
					aria-label={current.alt}
					data-hf-sample-cma-viewer=""
					onTouchStart={(event) => {
						touchStartX.current = event.changedTouches[0]?.clientX ?? null;
					}}
					onTouchEnd={(event) => {
						const start = touchStartX.current;
						touchStartX.current = null;
						if (start == null || openIndex === null) return;
						const delta = (event.changedTouches[0]?.clientX ?? start) - start;
						if (delta <= -40) showPage(openIndex + 1);
						if (delta >= 40) showPage(openIndex - 1);
					}}
				>
					<div className="flex items-center justify-between gap-2 px-3 py-2">
						<p className="min-w-0 truncate text-[13px] font-bold text-white">
							{current.page} / {SAMPLE_CMA_PAGES.length} · {current.title}
						</p>
						<button
							ref={closeButton}
							type="button"
							onClick={closeViewer}
							className="flex h-11 min-w-11 items-center justify-center rounded-full border border-[#2b4568] bg-[#172840] px-3 text-[14px] font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
						>
							Close
						</button>
					</div>
					<div className="relative min-h-0 flex-1 overflow-auto px-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
						<Image
							src={current.src}
							alt={current.alt}
							width={SAMPLE_CMA_PAGE_WIDTH}
							height={SAMPLE_CMA_PAGE_HEIGHT}
							loading="lazy"
							sizes="100vw"
							className="mx-auto h-auto w-full max-w-[720px]"
						/>
					</div>
					<div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-[#101c2e]/95 px-3 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
						<button
							type="button"
							onClick={() => openIndex !== null && showPage(openIndex - 1)}
							disabled={openIndex === 0}
							className="flex h-11 min-w-[88px] items-center justify-center rounded-[12px] border border-[#2b4568] bg-[#172840] px-3 text-[14px] font-bold text-white disabled:opacity-40"
						>
							Prev
						</button>
						<button
							type="button"
							onClick={() => openIndex !== null && showPage(openIndex + 1)}
							disabled={openIndex === SAMPLE_CMA_PAGES.length - 1}
							className="flex h-11 min-w-[88px] items-center justify-center rounded-[12px] bg-[#38bdf8] px-3 text-[14px] font-extrabold text-[#101c2e] disabled:opacity-40"
						>
							Next
						</button>
					</div>
				</div>
			) : null}
		</section>
	);
}
