'use server';

import dbConnect from '@/lib/dbConnect';
import Loan, { ILoan, IInstallment } from '@/models/Loan';
import { revalidatePath } from 'next/cache';

// Function to calculate late fees
function calculateLateFees(installment: IInstallment, loan: ILoan): number {
  const today = new Date();
  const dueDate = new Date(installment.dueDate);

  if (today > dueDate) {
    const daysLate = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
    const lateFee = daysLate * loan.dailyInterestRate * installment.amount;
    return lateFee;
  }

  return 0;
}

// Server Action to process a payment
export async function processPayment(loanId: string, installmentId: string) {
  try {
    await dbConnect();

    const loan = await Loan.findById(loanId);

    if (!loan) {
      throw new Error('Loan not found');
    }

    const installment = loan.installments.id(installmentId);

    if (!installment) {
      throw new Error('Installment not found');
    }

    // Calculate late fees if applicable
    const lateFee = calculateLateFees(installment, loan);
    loan.lateFees += lateFee;

    // Update installment status
    installment.status = 'paid';
    installment.paymentDate = new Date();

    // Update loan status if all installments are paid
    const allPaid = loan.installments.every((inst: IInstallment) => inst.status === 'paid');
    if (allPaid) {
      loan.status = 'paid';
    }

    await loan.save();

    // Revalidate the dashboard path to show the updated data
    revalidatePath('/dashboard');

    return { success: true, message: 'Payment processed successfully' };
  } catch (error) {
    return { success: false, message: (error as Error).message };
  }
}
