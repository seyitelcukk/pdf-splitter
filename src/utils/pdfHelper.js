import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';

export async function getPDFPageCount(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { 
    updateMetadata: false 
  });
  return pdfDoc.getPageCount();
}

export async function processPDFSplits(file, splitGroups, onProgress) {
  const arrayBuffer = await file.arrayBuffer();
  const srcDoc = await PDFDocument.load(arrayBuffer);
  const totalGroups = splitGroups.length;

  if (totalGroups === 1) {
    const group = splitGroups[0];
    const newDoc = await PDFDocument.create();
    const copiedPages = await newDoc.copyPages(srcDoc, group.pageIndices);
    copiedPages.forEach((page) => newDoc.addPage(page));
    const pdfBytes = await newDoc.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    if (onProgress) onProgress(1, 1);
    return {
      type: 'pdf',
      blob,
      fileName: group.fileName
    };
  }

  const zip = new JSZip();

  for (let i = 0; i < totalGroups; i++) {
    const group = splitGroups[i];
    const newDoc = await PDFDocument.create();
    const copiedPages = await newDoc.copyPages(srcDoc, group.pageIndices);
    copiedPages.forEach((page) => newDoc.addPage(page));
    const pdfBytes = await newDoc.save();
    zip.file(group.fileName, pdfBytes);
    if (onProgress) {
      onProgress(i + 1, totalGroups);
    }
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const baseName = file.name.replace(/\.[^/.]+$/, "");
  return {
    type: 'zip',
    blob: zipBlob,
    fileName: `${baseName}_split_pages.zip`
  };
}
