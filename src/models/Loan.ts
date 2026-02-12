import mongoose, { Schema, Document, model, models } from 'mongoose';
import { IUser } from './User';

// Interface for a loan with a populated client
export interface IPopulatedLoan extends Omit<ILoan, 'client'> {
  client: IUser;
}

// Interface for the Installment subdocument
export interface IInstallment extends Document {
  installmentNumber: number;
  dueDate: Date;
  amount: number;
  status: 'pending' | 'paid' | 'overdue';
  paymentDate?: Date;
}

// Schema for the Installment subdocument
const InstallmentSchema: Schema = new Schema({
  installmentNumber: { type: Number, required: true },
  dueDate: { type: Date, required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'paid', 'overdue'], default: 'pending' },
  paymentDate: { type: Date },
});

// Interface for the Loan document
export interface ILoan extends Document {
  client: mongoose.Schema.Types.ObjectId;
  principalAmount: number;
  disbursementDate: Date; // Manual disbursement date
  termDays: number;
  dueDate: Date;
  dailyInterestRate: number; // Daily interest rate for late payments
  lateFees: number; // Accumulated late fees
  paymentMethod: 'Efectivo' | 'Tarjeta de Débito';
  installments: IInstallment[];
  status: 'active' | 'paid' | 'overdue';
}

// Schema for the Loan document
const LoanSchema: Schema = new Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  principalAmount: { type: Number, required: true },
  disbursementDate: { type: Date, required: true },
  termDays: { type: Number, required: true },
  dueDate: { type: Date, required: true },
  dailyInterestRate: { type: Number, required: true, default: 0.05 }, // Example: 5% daily
  lateFees: { type: Number, default: 0 },
  paymentMethod: { type: String, enum: ['Efectivo', 'Tarjeta de Débito'], required: true },
  installments: [InstallmentSchema],
  status: { type: String, enum: ['active', 'paid', 'overdue'], default: 'active' },
}, { timestamps: true });

// Export the model, creating it if it doesn't already exist
const Loan = models.Loan || model<ILoan>('Loan', LoanSchema);

export default Loan;
