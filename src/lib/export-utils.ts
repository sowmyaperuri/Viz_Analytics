import { WidgetItem } from "@/components/dashboard/grid";
import { toPng } from "html-to-image";
import jsPDF from "jspdf";

export const exportAsJson = (data: any, fileName: string) => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = `${fileName}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);
};

export const exportAsImage = async (elementId: string, fileName: string) => {
    const element = document.getElementById(elementId);
    if (!element) {
        console.error(`Element with id ${elementId} not found`);
        return;
    }

    try {
        const dataUrl = await toPng(element, {
            cacheBust: true,
            filter: (node) => !node.classList?.contains('no-export')
        });

        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = `${fileName}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (err) {
        console.error("Export image failed", err);
        alert(`Failed to export image: ${err instanceof Error ? err.message : String(err)}`);
    }
};

export const exportAsPDF = async (elementId: string, fileName: string) => {
    const element = document.getElementById(elementId);
    if (!element) {
        console.error(`Element with id ${elementId} not found`);
        return;
    }

    try {
        const dataUrl = await toPng(element, {
            cacheBust: true,
            filter: (node) => !node.classList?.contains('no-export')
        });

        // Landscape A4
        const pdf = new jsPDF('l', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();

        const imgProps = pdf.getImageProperties(dataUrl);
        const imgWidth = imgProps.width;
        const imgHeight = imgProps.height;

        // Calculate functionality to fit to page
        const ratio = Math.min((pdfWidth - 20) / imgWidth, (pdfHeight - 20) / imgHeight);

        const finalWidth = imgWidth * ratio;
        const finalHeight = imgHeight * ratio;
        const x = (pdfWidth - finalWidth) / 2;
        const y = (pdfHeight - finalHeight) / 2;

        pdf.addImage(dataUrl, 'PNG', x, y, finalWidth, finalHeight);
        pdf.save(`${fileName}.pdf`);
    } catch (err) {
        console.error("Export PDF failed", err);
        alert(`Failed to export PDF: ${err instanceof Error ? err.message : String(err)}`);
    }
};
