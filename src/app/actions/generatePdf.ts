'use server';

import { promises as fs } from 'fs';
import path from 'path';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import dbConnect from '@/lib/dbConnect';
import Loan, { IInstallment, IPopulatedLoan } from '@/models/Loan';

// Function to generate a PDF for a loan
export async function generateLoanPdf(loanId: string): Promise<string> {
  await dbConnect();
  const loan = await Loan.findById(loanId).populate('client');

  if (!loan) {
    throw new Error('Loan not found');
  }

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage();
  const { width, height } = page.getSize();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontSize = 12;

  let y = height - 50;

  // Add header
  page.drawText('Loan Amortization Schedule', {
    x: 50,
    y,
    font,
    size: 18,
    color: rgb(0, 0.34, 0.7),
  });
  y -= 30;

  // Add client information
  page.drawText(`Client: ${loan.client.firstName} ${loan.client.lastName}`, { x: 50, y, font, size: fontSize });
  y -= 20;
  page.drawText(`Principal Amount: $${loan.principalAmount.toFixed(2)}`, { x: 50, y, font, size: fontSize });
  y -= 20;
  page.drawText(`Due Date: ${new Date(loan.dueDate).toLocaleDateString()}`, { x: 50, y, font, size: fontSize });
  y -= 30;

  // Add table header
  page.drawText('Installment', { x: 50, y, font, size: fontSize });
  page.drawText('Due Date', { x: 150, y, font, size: fontSize });
  page.drawText('Amount', { x: 250, y, font, size: fontSize });
  page.drawText('Status', { x: 350, y, font, size: fontSize });
  y -= 20;

  // Add table rows
  loan.installments.forEach((inst: IInstallment) => {
    page.drawText(inst.installmentNumber.toString(), { x: 50, y, font, size: fontSize });
    page.drawText(new Date(inst.dueDate).toLocaleDateString(), { x: 150, y, font, size: fontSize });
    page.drawText(`$${inst.amount.toFixed(2)}`, { x: 250, y, font, size: fontSize });
    page.drawText(inst.status, { x: 350, y, font, size: fontSize });
    y -= 20;
  });

  const pdfBytes = await pdfDoc.save();
  const pdfPath = path.join(process.cwd(), 'public', `${loanId}.pdf`);
  await fs.writeFile(pdfPath, pdfBytes);

  return `/${loanId}.pdf`;
}
