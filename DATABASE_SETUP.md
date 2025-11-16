# Database Setup Guide

## Current Status ✅

All database models and schemas have been created and are ready to use:
- ✅ 5 Mongoose models created (GolfShot, Session, Club, Analysis, Variable)
- ✅ Standard variables seed data ready (12 pre-configured variables)
- ✅ Database initialization script created
- ✅ Comprehensive documentation written
- ✅ All code committed and pushed to GitHub

## Prerequisites

To initialize the database, you need:

1. **MongoDB** running locally or a cloud instance (MongoDB Atlas)
2. **Node.js** and npm installed
3. **Dependencies** installed (`npm install` in server directory)

## Option 1: Using Docker (Recommended)

If you have Docker and Docker Compose installed:

```bash
# Start MongoDB container
docker-compose up -d mongodb

# Wait a few seconds for MongoDB to start
sleep 5

# Run the initialization script
cd server
node scripts/initDatabase.js
```

## Option 2: Using Local MongoDB

If you have MongoDB installed locally:

```bash
# Start MongoDB service
sudo service mongodb start
# or
sudo systemctl start mongod

# Run the initialization script
cd server
node scripts/initDatabase.js
```

## Option 3: Using MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

2. Create a new cluster and get your connection string

3. Create a `.env` file in the root directory:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/lmoptimizer?retryWrites=true&w=majority
   ```

4. Run the initialization script:
   ```bash
   cd server
   node scripts/initDatabase.js
   ```

## What the Initialization Script Does

When you run `node scripts/initDatabase.js`, it will:

1. ✅ Connect to your MongoDB database
2. ✅ Create all necessary indexes for optimal query performance
3. ✅ Seed 12 standard variables for all existing users:
   - **Ball Flight**: ballSpeed, launchAngle, spinRate, carryDistance
   - **Club Data**: clubSpeed, clubPath, faceAngle, attackAngle
   - **Impact**: smashFactor, dynamicLoft
   - **Environmental**: temperature, altitude
4. ✅ Display database statistics and collection counts
5. ✅ Verify everything is set up correctly

## Expected Output

When successful, you'll see:

```
🔌 Connecting to MongoDB...
✅ Connected to MongoDB

📊 Creating database indexes...
  ✓ Indexes created for User
  ✓ Indexes created for Feedback
  ✓ Indexes created for GolfShot
  ✓ Indexes created for Session
  ✓ Indexes created for Club
  ✓ Indexes created for Analysis
  ✓ Indexes created for Variable
✅ All indexes created

🌱 Seeding standard variables...
  Found X users
  ✓ Seeded variables for user: email@example.com (12 inserted)
✅ Standard variables seeded

📈 Database Statistics:
  Database: lmoptimizer
  Collections: 7
  Data Size: X.XX MB
  Index Size: X.XX MB

📋 Collection Counts:
  User: X documents
  Feedback: X documents
  GolfShot: X documents
  Session: X documents
  Club: X documents
  Analysis: X documents
  Variable: X documents

✅ Database initialization complete!

🔌 Database connection closed

✨ All done!
```

## Verifying the Setup

After initialization, you can verify the models are working:

```javascript
// In your application code
import { GolfShot, Session, Club, Variable } from './server/models/index.js';

// Check standard variables were created
const variables = await Variable.find({ isStandard: true });
console.log(`Found ${variables.length} standard variables`);

// Create a test shot
const shot = await GolfShot.create({
    userId: yourUserId,
    sessionId: yourSessionId,
    ballSpeed: 167.3,
    launchAngle: 12.4,
    spinRate: 2890,
    clubSpeed: 112.5,
    carryDistance: 278.5
});
console.log('Test shot created:', shot._id);
```

## Troubleshooting

### Connection Refused Error
```
MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017
```

**Solution**: MongoDB is not running. Start MongoDB using one of the methods above.

### Authentication Error
```
MongoServerError: Authentication failed
```

**Solution**: Check your MONGODB_URI in the .env file and ensure credentials are correct.

### Module Not Found Error
```
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'mongoose'
```

**Solution**: Run `npm install` in the server directory.

## Next Steps After Initialization

Once the database is initialized:

1. **Create API Endpoints** - Build REST APIs for CRUD operations on the models
2. **Integrate Launch Monitor** - Import shot data from your launch monitor
3. **Build Analytics** - Use the Analysis model to run statistical analyses
4. **Create Sessions** - Group shots into practice sessions
5. **Track Equipment** - Add your clubs and track performance

## Database Schema Overview

See `server/models/README.md` for complete documentation on:
- All model schemas and fields
- Available methods and static functions
- Usage examples
- Performance optimization tips
- Relationship diagrams

## Support

If you encounter any issues during database initialization, please check:
1. MongoDB is running and accessible
2. Connection string is correct in .env or environment variables
3. Node.js version is 18.0.0 or higher
4. All dependencies are installed

For detailed model documentation, see: `server/models/README.md`
