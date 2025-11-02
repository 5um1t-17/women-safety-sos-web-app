import { db } from '@/db';
import { emergencyContacts } from '@/db/schema';

async function main() {
    const sampleEmergencyContacts = [
        // User 1 (Priya) - 3 contacts
        {
            userId: 1,
            contactName: 'Sunita Sharma',
            contactPhone: '+91-9876543210',
            relationship: 'Mother',
            createdAt: new Date('2024-01-16').toISOString(),
        },
        {
            userId: 1,
            contactName: 'Rajesh Sharma',
            contactPhone: '+91-9876543211',
            relationship: 'Father',
            createdAt: new Date('2024-01-16').toISOString(),
        },
        {
            userId: 1,
            contactName: 'Deepika Reddy',
            contactPhone: '+91-9876543212',
            relationship: 'Friend',
            createdAt: new Date('2024-01-17').toISOString(),
        },
        
        // User 2 (Anjali) - 2 contacts
        {
            userId: 2,
            contactName: 'Arjun Patel',
            contactPhone: '+91-9876543213',
            relationship: 'Husband',
            createdAt: new Date('2024-01-21').toISOString(),
        },
        {
            userId: 2,
            contactName: 'Neha Patel',
            contactPhone: '+91-9876543214',
            relationship: 'Sister',
            createdAt: new Date('2024-01-21').toISOString(),
        },
        
        // User 3 (Sneha) - 3 contacts
        {
            userId: 3,
            contactName: 'Lakshmi Iyer',
            contactPhone: '+91-9876543215',
            relationship: 'Mother',
            createdAt: new Date('2024-02-02').toISOString(),
        },
        {
            userId: 3,
            contactName: 'Rohan Iyer',
            contactPhone: '+91-9876543216',
            relationship: 'Brother',
            createdAt: new Date('2024-02-02').toISOString(),
        },
        {
            userId: 3,
            contactName: 'Amit Kumar',
            contactPhone: '+91-9876543217',
            relationship: 'Colleague',
            createdAt: new Date('2024-02-03').toISOString(),
        },
        
        // User 4 (Kavya) - 2 contacts
        {
            userId: 4,
            contactName: 'Suresh Nair',
            contactPhone: '+91-9876543218',
            relationship: 'Father',
            createdAt: new Date('2024-02-11').toISOString(),
        },
        {
            userId: 4,
            contactName: 'Divya Menon',
            contactPhone: '+91-9876543219',
            relationship: 'Friend',
            createdAt: new Date('2024-02-11').toISOString(),
        },
        
        // User 5 (Riya) - 3 contacts
        {
            userId: 5,
            contactName: 'Pooja Agarwal',
            contactPhone: '+91-9876543220',
            relationship: 'Sister',
            createdAt: new Date('2024-02-16').toISOString(),
        },
        {
            userId: 5,
            contactName: 'Aditi Singh',
            contactPhone: '+91-9876543221',
            relationship: 'Friend',
            createdAt: new Date('2024-02-16').toISOString(),
        },
        {
            userId: 5,
            contactName: 'Radha Agarwal',
            contactPhone: '+91-9876543222',
            relationship: 'Mother',
            createdAt: new Date('2024-02-17').toISOString(),
        },
    ];

    await db.insert(emergencyContacts).values(sampleEmergencyContacts);
    
    console.log('✅ Emergency contacts seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});