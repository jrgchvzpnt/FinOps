import { NextPage } from 'next';
import dbConnect from '@/lib/dbConnect';
import Loan, { IPopulatedLoan } from '@/models/Loan';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

// Function to fetch loans from the database
async function getLoans(): Promise<IPopulatedLoan[]> {
  await dbConnect();
  const loans = await Loan.find({ status: 'active' }).populate('client');
  return JSON.parse(JSON.stringify(loans));
}

// Dashboard page component
const DashboardPage: NextPage = async () => {
  const loans = await getLoans();

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-6" style={{ color: '#0056b3' }}>
        Active Loans
      </h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Client</TableHead>
            <TableHead>Principal Amount</TableHead>
            <TableHead>Due Date</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loans.map((loan) => (
            <TableRow key={loan._id.toString()}>
              <TableCell>{loan.client.firstName} {loan.client.lastName}</TableCell>
              <TableCell>${loan.principalAmount.toFixed(2)}</TableCell>
              <TableCell>{new Date(loan.dueDate).toLocaleDateString()}</TableCell>
              <TableCell>
                <Badge
                  className={
                    new Date(loan.dueDate) < new Date()
                      ? 'bg-red-500 text-white'
                      : 'bg-green-500 text-white'
                  }
                >
                  {new Date(loan.dueDate) < new Date() ? 'Overdue' : 'Active'}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default DashboardPage;
