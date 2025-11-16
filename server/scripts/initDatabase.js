import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { seedStandardVariables } from '../seeds/standardVariables.js';
import User from '../models/User.js';

dotenv.config();

/**
 * Initialize database with indexes and seed data
 */
async function initDatabase() {
    try {
        console.log('🔌 Connecting to MongoDB...');

        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/lmoptimizer', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        console.log('✅ Connected to MongoDB');

        // Create indexes for all models
        console.log('\n📊 Creating database indexes...');

        const models = mongoose.modelNames();
        for (const modelName of models) {
            const model = mongoose.model(modelName);
            await model.createIndexes();
            console.log(`  ✓ Indexes created for ${modelName}`);
        }

        console.log('✅ All indexes created');

        // Seed standard variables for existing users
        console.log('\n🌱 Seeding standard variables...');

        const users = await User.find({});
        console.log(`  Found ${users.length} users`);

        for (const user of users) {
            try {
                const result = await seedStandardVariables(user._id);
                console.log(`  ✓ Seeded variables for user: ${user.email} (${result.inserted || 0} inserted)`);
            } catch (error) {
                console.log(`  ⚠️  Error seeding for ${user.email}: ${error.message}`);
            }
        }

        console.log('✅ Standard variables seeded');

        // Database statistics
        console.log('\n📈 Database Statistics:');
        const stats = await mongoose.connection.db.stats();
        console.log(`  Database: ${stats.db}`);
        console.log(`  Collections: ${stats.collections}`);
        console.log(`  Data Size: ${(stats.dataSize / 1024 / 1024).toFixed(2)} MB`);
        console.log(`  Index Size: ${(stats.indexSize / 1024 / 1024).toFixed(2)} MB`);

        // Collection counts
        console.log('\n📋 Collection Counts:');
        for (const modelName of models) {
            const model = mongoose.model(modelName);
            const count = await model.countDocuments();
            console.log(`  ${modelName}: ${count} documents`);
        }

        console.log('\n✅ Database initialization complete!');

    } catch (error) {
        console.error('❌ Database initialization failed:', error);
        throw error;
    } finally {
        await mongoose.connection.close();
        console.log('\n🔌 Database connection closed');
    }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
    initDatabase()
        .then(() => {
            console.log('\n✨ All done!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n💥 Failed:', error);
            process.exit(1);
        });
}

export default initDatabase;
