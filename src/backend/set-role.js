// Usage: node src/backend/set-role.js someone@example.com admin
import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import User from './User.js';

const [email, role] = process.argv.slice(2);

if (!email || !['user', 'agent', 'admin'].includes(role)) {
  console.log('Usage: node src/backend/set-role.js <email> <user|agent|admin>');
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);
const result = await User.updateOne({ email: email.toLowerCase() }, { role });
console.log(result.matchedCount ? `${email} is now: ${role}` : `No account found for ${email}`);
await mongoose.disconnect();
