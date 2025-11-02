import { db } from '@/db';
import { users } from '@/db/schema';
import bcrypt from 'bcrypt';

async function main() {
    const passwordHash = await bcrypt.hash('password123', 10);
    
    const sampleUsers = [
        {
            fullName: 'Priya Sharma',
            email: 'priya.sharma@example.com',
            phone: '+91-9876543210',
            passwordHash: passwordHash,
            createdAt: new Date('2024-12-15T10:30:00Z').toISOString(),
            updatedAt: new Date('2024-12-15T10:30:00Z').toISOString(),
        },
        {
            fullName: 'Anjali Patel',
            email: 'anjali.patel@example.com',
            phone: '+91-9876543211',
            passwordHash: passwordHash,
            createdAt: new Date('2024-12-18T14:20:00Z').toISOString(),
            updatedAt: new Date('2024-12-18T14:25:00Z').toISOString(),
        },
        {
            fullName: 'Sneha Reddy',
            email: 'sneha.reddy@example.com',
            phone: '+91-9876543212',
            passwordHash: passwordHash,
            createdAt: new Date('2024-12-22T09:15:00Z').toISOString(),
            updatedAt: new Date('2024-12-22T09:15:00Z').toISOString(),
        },
        {
            fullName: 'Kavya Nair',
            email: 'kavya.nair@example.com',
            phone: '+91-9876543213',
            passwordHash: passwordHash,
            createdAt: new Date('2024-12-28T16:45:00Z').toISOString(),
            updatedAt: new Date('2024-12-28T17:00:00Z').toISOString(),
        },
        {
            fullName: 'Riya Singh',
            email: 'riya.singh@example.com',
            phone: '+91-9876543214',
            passwordHash: passwordHash,
            createdAt: new Date('2025-01-05T11:10:00Z').toISOString(),
            updatedAt: new Date('2025-01-05T11:10:00Z').toISOString(),
        }
    ];

    await db.insert(users).values(sampleUsers);
    
    console.log('✅ Users seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});