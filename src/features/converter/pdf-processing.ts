import imageCompression from "browser-image-compression";

const MAX_IMAGE_SIZE_MB = 2;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;
const RENDER_SCALE = 2;

export type RenderedJpg = {
  name: string;
  blob: Blob;
  compressed: boolean;
};

type ProcessPdfOptions = {
  onProgress?: (progress: number, page: number, totalPages: number) => void;
  onPageCompressed?: (page: number) => void;
};

function pageFileName(pageNumber: number) {
  return `page-${String(pageNumber).padStart(3, "0")}.jpg`;
}

function canvasToJpg(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("无法从 Canvas 导出 JPG。"));
          return;
        }

        resolve(blob);
      },
      "image/jpeg",
      0.92,
    );
  });
}

async function compressIfNeeded(blob: Blob, name: string) {
  if (blob.size <= MAX_IMAGE_SIZE_BYTES) {
    return { blob, compressed: false };
  }

  const imageFile = new File([blob], name, { type: "image/jpeg" });
  const compressed = await imageCompression(imageFile, {
    maxSizeMB: MAX_IMAGE_SIZE_MB,
    maxIteration: 16,
    useWebWorker: true,
    fileType: "image/jpeg",
    initialQuality: 0.86,
  });

  return { blob: compressed, compressed: true };
}

export async function processPdfToJpgs(file: File, options: ProcessPdfOptions = {}) {
  const pdfjs = await import("pdfjs-dist");

  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.mjs",
    import.meta.url,
  ).toString();

  const data = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data });
  const pdf = await loadingTask.promise;
  const pages: RenderedJpg[] = [];
  let compressedPages = 0;
  const pageCount = pdf.numPages;

  for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale: RENDER_SCALE });
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("当前浏览器无法创建 Canvas 2D 上下文。");
    }

    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);

    await page.render({ canvas, canvasContext: context, viewport }).promise;

    const name = pageFileName(pageNumber);
    const jpg = await canvasToJpg(canvas);
    const result = await compressIfNeeded(jpg, name);

    if (result.compressed) {
      compressedPages += 1;
      options.onPageCompressed?.(pageNumber);
    }

    pages.push({
      name,
      blob: result.blob,
      compressed: result.compressed,
    });

    canvas.width = 1;
    canvas.height = 1;
    options.onProgress?.(Math.round((pageNumber / pageCount) * 100), pageNumber, pageCount);
  }

  await loadingTask.destroy();

  return {
    pageCount,
    compressedPages,
    pages,
  };
}
