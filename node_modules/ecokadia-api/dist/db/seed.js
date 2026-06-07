import { db } from './index.js';
import { wasteCategories, locations } from './schema/index.js';
async function seed() {
    console.log('Seeding database...');
    try {
        // Seed Waste Categories
        const categories = [
            { slug: 'plastik', name: 'Plastik', pointsPerKg: 500, icon: 'recycling' },
            { slug: 'kertas', name: 'Kertas & Karton', pointsPerKg: 300, icon: 'description' },
            { slug: 'kaca', name: 'Kaca & Beling', pointsPerKg: 200, icon: 'wine_bar' },
            { slug: 'logam', name: 'Logam & Kaleng', pointsPerKg: 800, icon: 'settings' },
            { slug: 'organik', name: 'Organik', pointsPerKg: 100, icon: 'eco' },
            { slug: 'b3', name: 'B3 (Berbahaya)', pointsPerKg: 1000, icon: 'warning' },
        ];
        await db.insert(wasteCategories).values(categories).onConflictDoNothing({ target: wasteCategories.slug });
        // Seed Locations
        const locs = [
            { type: 'smart_bin', name: 'Smart Bin #042', address: 'Jl. Ahmad Yani, Kadia', latitude: '-3.9750', longitude: '122.5180', capacity: 40 },
            { type: 'bank_sampah', name: 'Bank Sampah Budi Daya', address: 'Kompleks Perumahan, Kadia', latitude: '-3.9800', longitude: '122.5220', operatingHours: 'Buka (08:00 - 16:00)' },
            { type: 'tps', name: 'TPS Terpadu Pusat', address: 'Jl. MT Haryono', latitude: '-3.9720', longitude: '122.5250' }
        ];
        await db.insert(locations).values(locs);
        console.log('Seed completed successfully!');
        process.exit(0);
    }
    catch (err) {
        console.error('Seed failed:', err);
        process.exit(1);
    }
}
seed();
