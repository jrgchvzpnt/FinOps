import { Schema, Document, model, models } from 'mongoose';

// Interface for the User document
export interface IUser extends Document {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  loans: Schema.Types.ObjectId[];
}

// Schema for the User document
const UserSchema: Schema = new Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  loans: [{ type: Schema.Types.ObjectId, ref: 'Loan' }],
}, { timestamps: true });

// Export the model, creating it if it doesn't already exist
const User = models.User || model<IUser>('User', UserSchema);

export default User;
