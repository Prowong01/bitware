import { convertToHtml } from 'mammoth';

const MAX_SIZE = 320;
let pdfjs: any | null = null;
let workerConfigured = false;

export const generatePdfThumbnail = async (
	fileName: string,
	url: string
): Promise<string | null> => {
	const pdfjs = await getPdfJs();
	if (!pdfjs) {
		// SSR or no Worker support: skip generating, let caller use a fallback icon
		return null;
	}

	const res = await fetch(url, { mode: 'cors' });
	if (!res.ok) {
		console.warn(`Failed to fetch PDF: ${res.status} ${res.statusText}`);
		return null;
	}
	let data = await res.arrayBuffer();

	const ext = fileName.toLowerCase().split('.').pop();
	const isPdf = ext === 'pdf';
	const isDocx = ext === 'docx' || ext === 'doc';

	if (!isPdf) {
		if (!isDocx) {
			// Unsupported non-PDF, non-DOCX: skip thumbnail generation
			return null;
		}

		// Lazy-load heavy browser-only libs
		const [{ default: html2pdf }] = await Promise.all([import('html2pdf.js')]);

		const { value: html, messages } = await convertToHtml({ arrayBuffer: data });
		if (messages.length > 0) {
			console.warn('Mammoth conversion messages:', messages);
		}
		const options = {
			margin: 0,
			filename: fileName.replace(/\.[^/.]+$/, '') + '.pdf',
			image: { type: 'jpeg', quality: 0.86 },
			html2canvas: {
				scale: 1,
				width: MAX_SIZE,
				height: MAX_SIZE,
			},
			jsPDF: { unit: 'px', format: [MAX_SIZE, MAX_SIZE] },
		};
		const pdfBlob: Blob = await html2pdf()
			.from(html)
			.set(options as any)
			.outputPdf('blob');
		data = await pdfBlob.arrayBuffer();
	}

	const loadingTask = pdfjs.getDocument({ data });
	const pdf = await loadingTask.promise;
	const page = await pdf.getPage(1);

	const baseViewport = page.getViewport({ scale: 1 });
	const scale = Math.min(1, MAX_SIZE / Math.max(baseViewport.width, baseViewport.height));
	const viewport = page.getViewport({ scale });

	const canvas = document.createElement('canvas');
	canvas.width = Math.max(1, Math.floor(viewport.width));
	canvas.height = Math.max(1, Math.floor(viewport.height));
	const ctx = canvas.getContext('2d')!;

	await page.render({ canvasContext: ctx, viewport }).promise;
	return canvas.toDataURL('image/jpeg', 0.86);
};

const getPdfJs = async () => {
	if (pdfjs) return pdfjs;

	// Lazy-load pdfjs-dist only in the browser
	const importedPdfjs = await import('pdfjs-dist');

	// Configure the ESM worker once (browser only)
	if (!workerConfigured && typeof Worker !== 'undefined') {
		// Equivalent to your snippet, but via the imported module object
		importedPdfjs.GlobalWorkerOptions.workerPort = new Worker(
			new URL('../../../../node_modules/pdfjs-dist/build/pdf.worker.mjs', import.meta.url),
			{ type: 'module' }
		);
		workerConfigured = true;
	}

	pdfjs = importedPdfjs;
	return pdfjs;
};
