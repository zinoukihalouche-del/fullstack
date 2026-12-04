// scripts/seedUser.js
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { connectDB } from '../config/database.js';

await connectDB();

const hashed = await bcrypt.hash('123456', 10);
await User.create({
    nom: 'Admin',
    prenom: 'Test',
    email: 'admin@test.com',
    motDePasse: hashed,
    role: 'ADMIN',
    pole: 'RH',
});

console.log('✅ User created');
process.exit();