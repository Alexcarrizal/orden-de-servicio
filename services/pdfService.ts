import jsPDF from 'jspdf';
import { ServiceOrderWithClient, WorkshopSettings, OrderStatus, AdvanceNoteWithClient } from '../types';

export const generateOrderPdf = (order: ServiceOrderWithClient, settings: WorkshopSettings) => {
    // Usar tamaño 'letter' en orientación vertical (portrait)
    const doc = new jsPDF('p', 'pt', 'letter');
    const pageHeight = doc.internal.pageSize.height; // 792 pt
    const pageWidth = doc.internal.pageSize.width; // 612 pt
    const margin = 30;
    const contentWidth = pageWidth - margin * 2;
    const halfPageHeight = pageHeight / 2; // 396 pt

    const drawHalfPage = (yOffset: number) => {
        const cursor = { y: yOffset + margin };

        // --- ENCABEZADO ---
        const headerStartY = cursor.y;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.text(settings.name, margin, cursor.y);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        cursor.y += 12;
        doc.text(settings.address, margin, cursor.y);
        cursor.y += 10;
        let contactInfo = `Tel: ${settings.phone}`;
        if (settings.website) {
            contactInfo += ` | Web: ${settings.website}`;
        }
        doc.text(contactInfo, margin, cursor.y);
        
        // Información de la orden (derecha)
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text('Orden de Servicio', pageWidth - margin, headerStartY + 20, { align: 'right' });
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.text(`N°: ${order.id}`, pageWidth - margin, headerStartY + 32, { align: 'right' });
        doc.text(`Fecha: ${new Date(order.entryDate).toLocaleDateString('es-MX')}`, pageWidth - margin, headerStartY + 44, { align: 'right' });

        cursor.y = headerStartY + 55;
        doc.setLineWidth(0.5);
        doc.line(margin, cursor.y, pageWidth - margin, cursor.y);
        cursor.y += 20;

        // --- INFORMACIÓN CLIENTE Y EQUIPO ---
        const col1X = margin;
        const col2X = margin + contentWidth / 2 + 10;
        const fieldStartY = cursor.y;

        const drawField = (label: string, value: string, x: number, y: number) => {
            doc.setFont('helvetica', 'bold').setFontSize(8).text(label, x, y);
            doc.setFont('helvetica', 'normal').setFontSize(9).text(value || '-', x + 55, y);
            return y + 15;
        };

        let currentYCol1 = fieldStartY;
        let currentYCol2 = fieldStartY;

        currentYCol1 = drawField('Cliente:', order.client.name, col1X, currentYCol1);
        currentYCol1 = drawField('Teléfono:', order.client.phone, col1X, currentYCol1);
        if (order.client.email) {
            currentYCol1 = drawField('Email:', order.client.email, col1X, currentYCol1);
        }

        currentYCol2 = drawField('Equipo:', `${order.device.type} ${order.device.brand}`, col2X, currentYCol2);
        currentYCol2 = drawField('Modelo:', order.device.model, col2X, currentYCol2);
        currentYCol2 = drawField('N° Serie:', order.device.serialNumber, col2X, currentYCol2);

        cursor.y = Math.max(currentYCol1, currentYCol2) + 10;

        // --- PROBLEMA Y DIAGNÓSTICO ---
        const drawMultiLineField = (label: string, value: string, maxHeight: number) => {
            doc.setFont('helvetica', 'bold').setFontSize(8).text(label, margin, cursor.y);
            cursor.y += 12;
            doc.setFont('helvetica', 'normal').setFontSize(9);
            
            const textLines = doc.splitTextToSize(value || 'N/A', contentWidth - 10);
            
            // Truncate if too long
            const availableLines = Math.floor(maxHeight / 10); // Approx line height
            let linesToDraw = textLines;
            if (linesToDraw.length > availableLines) {
                linesToDraw = textLines.slice(0, availableLines);
                linesToDraw[linesToDraw.length - 1] += '...';
            }

            const rectHeight = linesToDraw.length * 10 + 8;
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, cursor.y - 2, contentWidth, rectHeight, 'FD');
            doc.text(linesToDraw, margin + 5, cursor.y + 8);
            cursor.y += rectHeight + 8;
        };
        
        drawMultiLineField('Problema Reportado:', order.reportedProblem, 30);
        drawMultiLineField('Diagnóstico Técnico:', order.technicalDiagnosis, 30);
        
        // --- ESTADO Y COSTOS ---
        doc.setFont('helvetica', 'bold').setFontSize(8).text('Técnico:', margin, cursor.y);
        doc.setFont('helvetica', 'normal').setFontSize(9).text(order.assignedTechnician || 'Sin asignar', margin + 40, cursor.y);
        cursor.y += 15;
        doc.setFont('helvetica', 'bold').setFontSize(8).text('Estado:', margin, cursor.y);
        doc.setFont('helvetica', 'normal').setFontSize(9).text(order.status, margin + 40, cursor.y);
        
        const costYStart = cursor.y - 15;
        const costColX = col2X + 80;

        doc.setFont('helvetica', 'bold').setFontSize(8);
        doc.text('Costo Est:', costColX, costYStart);
        doc.setFont('helvetica', 'normal').setFontSize(9);
        doc.text(order.estimatedCost.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' }), costColX + 55, costYStart);
        
        doc.setFont('helvetica', 'bold').setFontSize(8);
        doc.text('Anticipo:', costColX, costYStart + 15);
        doc.setFont('helvetica', 'normal').setFontSize(9);
        doc.text((order.advancePayment || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' }), costColX + 55, costYStart + 15);
        
        doc.setFont('helvetica', 'bold').setFontSize(8);
        doc.text('Costo Final:', costColX, costYStart + 30);
        doc.setFont('helvetica', 'normal').setFontSize(9);
        doc.text(order.finalCost.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' }), costColX + 55, costYStart + 30);


        // --- FIRMA ---
        const signatureY = yOffset + halfPageHeight - 40;
        doc.setLineWidth(0.5);
        doc.line(margin + contentWidth / 2, signatureY, pageWidth - margin, signatureY);
        doc.setFont('helvetica', 'normal').setFontSize(8);
        doc.text('Firma de Conformidad del Cliente', margin + contentWidth / 2 + (contentWidth/4), signatureY + 10, { align: 'center' });
    };

    // Dibujar las dos mitades
    drawHalfPage(0);
    
    // Línea de corte
    doc.setLineDashPattern([2, 2], 0);
    doc.setDrawColor(150);
    doc.line(margin, halfPageHeight, pageWidth - margin, halfPageHeight);
    doc.setLineDashPattern([], 0);

    drawHalfPage(halfPageHeight);

    doc.save(`Orden-${order.id}.pdf`);
};

export const generateDeliveryNotePdf = (order: ServiceOrderWithClient, settings: WorkshopSettings) => {
    const doc = new jsPDF('p', 'pt', 'letter');
    const pageHeight = doc.internal.pageSize.height;
    const pageWidth = doc.internal.pageSize.width;
    const margin = 30;
    const contentWidth = pageWidth - margin * 2;
    const halfPageHeight = pageHeight / 2;

    const drawHalfPage = (yOffset: number) => {
        let cursor = { y: yOffset + margin };

        // --- HEADER ---
        const headerStartY = cursor.y;
        doc.setFont('helvetica', 'bold').setFontSize(16).text(settings.name, margin, cursor.y);

        doc.setFont('helvetica', 'normal').setFontSize(8);
        cursor.y += 12;
        doc.text(settings.address, margin, cursor.y);
        cursor.y += 10;
        doc.text(`Tel: ${settings.phone}${settings.website ? ` | Web: ${settings.website}` : ''}`, margin, cursor.y);
        
        doc.setFont('helvetica', 'bold').setFontSize(12).text('Nota de Entrega de Equipo', pageWidth - margin, headerStartY + 20, { align: 'right' });
        doc.setFont('helvetica', 'normal').setFontSize(9);
        doc.text(`N° Orden: ${order.id}`, pageWidth - margin, headerStartY + 32, { align: 'right' });
        doc.text(`Fecha Entrega: ${new Date().toLocaleDateString('es-MX')}`, pageWidth - margin, headerStartY + 44, { align: 'right' });

        cursor.y = headerStartY + 55;
        doc.setLineWidth(0.5).line(margin, cursor.y, pageWidth - margin, cursor.y);
        cursor.y += 20;

        // --- CLIENT & DEVICE INFO ---
        const col1X = margin;
        const col2X = margin + contentWidth / 2 + 10;
        const fieldStartY = cursor.y;
        const drawField = (label: string, value: string, x: number, y: number) => {
            doc.setFont('helvetica', 'bold').setFontSize(8).text(label, x, y);
            doc.setFont('helvetica', 'normal').setFontSize(9).text(value || '-', x + 60, y);
            return y + 15;
        };
        let currentYCol1 = fieldStartY, currentYCol2 = fieldStartY;
        currentYCol1 = drawField('Cliente:', order.client.name, col1X, currentYCol1);
        currentYCol1 = drawField('Teléfono:', order.client.phone, col1X, currentYCol1);
        currentYCol2 = drawField('Equipo:', `${order.device.type} ${order.device.brand}`, col2X, currentYCol2);
        currentYCol2 = drawField('N° Serie:', order.device.serialNumber, col2X, currentYCol2);
        cursor.y = Math.max(currentYCol1, currentYCol2) + 10;

        // --- WORK DONE ---
        const drawMultiLineField = (label: string, value: string, maxHeight: number) => {
            doc.setFont('helvetica', 'bold').setFontSize(8).text(label, margin, cursor.y);
            cursor.y += 12;
            doc.setFont('helvetica', 'normal').setFontSize(9);
            const textLines = doc.splitTextToSize(value || 'N/A', contentWidth - 10);
            const availableLines = Math.floor(maxHeight / 10);
            let linesToDraw = textLines;
            if (linesToDraw.length > availableLines) {
                linesToDraw = textLines.slice(0, availableLines);
                linesToDraw[linesToDraw.length - 1] += '...';
            }
            const rectHeight = linesToDraw.length * 10 + 8;
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, cursor.y - 2, contentWidth, rectHeight, 'FD');
            doc.text(linesToDraw, margin + 5, cursor.y + 8);
            cursor.y += rectHeight + 8;
        };
        
        const workDoneLabel = order.status === OrderStatus.NotRepaired 
            ? 'Motivo de No Reparación:' 
            : 'Trabajo Realizado / Diagnóstico Final:';
        
        const workDoneValue = order.status === OrderStatus.NotRepaired 
            ? order.nonRepairReason 
            : order.technicalDiagnosis;

        drawMultiLineField(workDoneLabel, workDoneValue || '', 40);
        drawMultiLineField('Observaciones Adicionales:', order.observations, 30);
        
        if (order.warranty && order.warranty.trim() !== '') {
            drawMultiLineField('Garantía Aplicada:', order.warranty, 30);
        }

        // --- FINANCIAL SUMMARY & SIGNATURE ---
        const finalBlockY = Math.max(cursor.y, yOffset + halfPageHeight - 140);
        cursor.y = finalBlockY;
        
        // --- FINANCIAL SUMMARY ---
        const finalCost = order.finalCost;
        const advance = order.advancePayment || 0;
        const totalToPay = finalCost - advance;
        
        const costX = pageWidth - margin - 150;
        const valueX = pageWidth - margin;

        doc.setFont('helvetica', 'normal').setFontSize(9);
        doc.text('Costo Final:', costX, cursor.y, { align: 'right' });
        doc.text(finalCost.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' }), valueX, cursor.y, { align: 'right' });
        cursor.y += 15;
        
        doc.text('Anticipo Recibido:', costX, cursor.y, { align: 'right' });
        doc.text(`- ${advance.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}`, valueX, cursor.y, { align: 'right' });
        cursor.y += 5;
        
        doc.setLineWidth(0.5).line(costX - 10, cursor.y, valueX, cursor.y);
        cursor.y += 15;

        doc.setFont('helvetica', 'bold').setFontSize(11);
        doc.text('TOTAL A PAGAR:', costX, cursor.y, { align: 'right' });
        doc.text(totalToPay.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' }), valueX, cursor.y, { align: 'right' });
        
        
        // --- SIGNATURE & ACCEPTANCE ---
        const signatureY = finalBlockY + 5;
        doc.setFont('helvetica', 'italic').setFontSize(8);
        
        const acceptanceTextLines = order.status === OrderStatus.NotRepaired
            ? [
                'He sido informado del motivo por el cual mi equipo no fue reparado.',
                'No presento reclamos posteriores sobre el diagnóstico realizado.'
              ]
            : [
                'He recibido mi equipo descrito anteriormente a mi entera satisfacción',
                'En Software no hay ningún tipo de garantía',
                'La garantía de los componentes varía según el distribuidor'
              ];
        doc.text(acceptanceTextLines, margin, signatureY);

        const signatureLineY = yOffset + halfPageHeight - 40;
        doc.setLineWidth(0.5);
        doc.line(margin, signatureLineY, contentWidth/2, signatureLineY);
        doc.setFont('helvetica', 'normal').setFontSize(8);
        doc.text('Firma de Conformidad del Cliente', margin + contentWidth/4, signatureLineY + 10, { align: 'center' });
    };

    drawHalfPage(0);
    
    doc.setLineDashPattern([2, 2], 0).setDrawColor(150);
    doc.line(margin, halfPageHeight, pageWidth - margin, halfPageHeight);
    doc.setLineDashPattern([], 0);

    drawHalfPage(halfPageHeight);

    doc.save(`Nota-Entrega-${order.id}.pdf`);
};

export const generateAdvanceNotePdf = (note: AdvanceNoteWithClient, settings: WorkshopSettings) => {
    const doc = new jsPDF('p', 'pt', 'letter');
    const pageHeight = doc.internal.pageSize.height;
    const pageWidth = doc.internal.pageSize.width;
    const margin = 30;
    const contentWidth = pageWidth - margin * 2;
    const halfPageHeight = pageHeight / 2;

    const drawHalfPage = (yOffset: number) => {
        let cursor = { y: yOffset + margin };

        // --- HEADER ---
        const headerStartY = cursor.y;
        doc.setFont('helvetica', 'bold').setFontSize(16).text(settings.name, margin, cursor.y);
        doc.setFont('helvetica', 'normal').setFontSize(8);
        cursor.y += 12;
        doc.text(settings.address, margin, cursor.y);
        cursor.y += 10;
        doc.text(`Tel: ${settings.phone}${settings.website ? ` | Web: ${settings.website}` : ''}`, margin, cursor.y);
        
        doc.setFont('helvetica', 'bold').setFontSize(12).text('Nota de Anticipo', pageWidth - margin, headerStartY + 20, { align: 'right' });
        doc.setFont('helvetica', 'normal').setFontSize(9);
        doc.text(`N°: ${note.id}`, pageWidth - margin, headerStartY + 32, { align: 'right' });
        doc.text(`Fecha: ${new Date(note.date).toLocaleDateString('es-MX')}`, pageWidth - margin, headerStartY + 44, { align: 'right' });

        cursor.y = headerStartY + 55;
        doc.setLineWidth(0.5).line(margin, cursor.y, pageWidth - margin, cursor.y);
        cursor.y += 20;

        // --- CLIENT INFO ---
        const fieldStartY = cursor.y;
        const drawField = (label: string, value: string, y: number) => {
            doc.setFont('helvetica', 'bold').setFontSize(9).text(label, margin, y);
            doc.setFont('helvetica', 'normal').setFontSize(10).text(value || '-', margin + 60, y);
            return y + 18;
        };
        let currentY = fieldStartY;
        currentY = drawField('Cliente:', note.client.name, currentY);
        currentY = drawField('Teléfono:', note.client.phone, currentY);
        cursor.y = currentY + 10;

        // --- CONCEPT ---
        doc.setFont('helvetica', 'bold').setFontSize(9).text('Concepto:', margin, cursor.y);
        cursor.y += 15;
        doc.setFont('helvetica', 'normal').setFontSize(10);
        const textLines = doc.splitTextToSize(note.concept || 'N/A', contentWidth - 10);
        const rectHeight = textLines.length * 12 + 10;
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, cursor.y - 4, contentWidth, rectHeight, 'FD');
        doc.text(textLines, margin + 5, cursor.y + 10);
        cursor.y += rectHeight + 15;
        
        // --- FINANCIALS & SIGNATURE ---
        const financialY = Math.max(cursor.y, yOffset + halfPageHeight - 100);
        cursor.y = financialY;

        const costX = pageWidth - margin - 150;
        const valueX = pageWidth - margin;

        const drawFinancialRow = (label: string, value: number, isNegative = false) => {
            doc.setFont('helvetica', 'normal').setFontSize(10);
            doc.text(label, costX, cursor.y, { align: 'right' });
            doc.text(`${isNegative ? '- ' : ''}${value.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}`, valueX, cursor.y, { align: 'right' });
            cursor.y += 18;
        }

        drawFinancialRow('Monto Total:', note.totalAmount);
        drawFinancialRow('Anticipo Recibido:', note.advanceAmount, true);
        
        doc.setLineWidth(0.5).line(costX - 10, cursor.y - 5, valueX, cursor.y - 5);

        doc.setFont('helvetica', 'bold').setFontSize(11);
        doc.text('SALDO RESTANTE:', costX, cursor.y + 5, { align: 'right' });
        doc.text((note.totalAmount - note.advanceAmount).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' }), valueX, cursor.y + 5, { align: 'right' });

        const signatureY = yOffset + halfPageHeight - 40;
        doc.setLineWidth(0.5);
        doc.line(margin, signatureY, margin + contentWidth / 2, signatureY);
        doc.setFont('helvetica', 'normal').setFontSize(8);
        doc.text('Firma de Conformidad del Cliente', margin + (contentWidth / 4), signatureY + 10, { align: 'center' });
    };

    drawHalfPage(0);
    doc.setLineDashPattern([2, 2], 0).setDrawColor(150);
    doc.line(margin, halfPageHeight, pageWidth - margin, halfPageHeight);
    doc.setLineDashPattern([], 0);
    drawHalfPage(halfPageHeight);

    doc.save(`Anticipo-${note.id}.pdf`);
};