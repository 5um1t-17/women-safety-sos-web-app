import { db } from '@/db';
import { sosAlerts } from '@/db/schema';

async function main() {
    const sampleAlerts = [
        {
            userId: 1,
            latitude: 28.6139,
            longitude: 77.2090,
            alertMessage: 'Need immediate help! Unsafe situation',
            status: 'active',
            createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            resolvedAt: null,
        },
        {
            userId: 2,
            latitude: 19.0760,
            longitude: 72.8777,
            alertMessage: 'Being followed by someone',
            status: 'resolved',
            createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
            resolvedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 3,
            latitude: 12.9716,
            longitude: 77.5946,
            alertMessage: 'Accident occurred, need assistance',
            status: 'resolved',
            createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            resolvedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 4,
            latitude: 17.3850,
            longitude: 78.4867,
            alertMessage: 'Medical emergency',
            status: 'active',
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            resolvedAt: null,
        },
        {
            userId: 5,
            latitude: 13.0827,
            longitude: 80.2707,
            alertMessage: null,
            status: 'resolved',
            createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            resolvedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 1,
            latitude: 28.6139,
            longitude: 77.2090,
            alertMessage: 'Stranded in unknown location',
            status: 'resolved',
            createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
            resolvedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 3,
            latitude: 19.0760,
            longitude: 72.8777,
            alertMessage: 'Vehicle breakdown at night',
            status: 'active',
            createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
            resolvedAt: null,
        },
        {
            userId: 2,
            latitude: 12.9716,
            longitude: 77.5946,
            alertMessage: null,
            status: 'resolved',
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            resolvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 4,
            latitude: 17.3850,
            longitude: 78.4867,
            alertMessage: 'Being followed by someone',
            status: 'cancelled',
            createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            resolvedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 1 * 60 * 60 * 1000).toISOString(),
        },
        {
            userId: 5,
            latitude: 13.0827,
            longitude: 80.2707,
            alertMessage: 'Need immediate help! Unsafe situation',
            status: 'resolved',
            createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
            resolvedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(),
        },
    ];

    await db.insert(sosAlerts).values(sampleAlerts);
    
    console.log('✅ SOS Alerts seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});