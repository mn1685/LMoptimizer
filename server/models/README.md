# LMOptimizer Database Models

Comprehensive database schema for golf launch monitor data analysis and optimization.

## Overview

The LMOptimizer database consists of 7 main models designed to capture, store, and analyze golf shot data from launch monitors. The schema supports:

- **Data Collection**: Store detailed shot data from various launch monitor brands
- **Session Management**: Group shots into practice sessions with goals and summaries
- **Equipment Tracking**: Manage club specifications and performance statistics
- **Variable Isolation**: Identify and analyze specific variables affecting performance
- **AI-Powered Analysis**: Store analysis results, insights, and recommendations

## Models

### 1. User
**Location**: `server/models/User.js`

Core user model with authentication, subscription, and preferences.

**Key Fields**:
- Authentication: `email`, `password`, `emailVerified`
- Profile: `firstName`, `lastName`, `profilePicture`
- Subscription: `subscriptionStatus`, `subscriptionId`
- Preferences: `researchPreferences`, `presentationSettings`
- Admin: `isAdmin`, `resetPasswordToken`

### 2. Feedback
**Location**: `server/models/Feedback.js`

User feedback and bug reports.

**Key Fields**:
- `userId`: Reference to User (optional for anonymous feedback)
- `type`: enum ['bug', 'feature', 'other']
- `message`: Feedback content

### 3. GolfShot
**Location**: `server/models/GolfShot.js`

Stores individual shot data from launch monitors. This is the core data model.

**Categories**:

#### Ball Data
- `ballSpeed` - Ball velocity at impact (mph/m/s)
- `launchAngle` - Vertical launch angle (degrees)
- `launchDirection` - Horizontal launch direction (degrees)
- `spinRate` - Total spin rate (rpm)
- `backSpin` - Backspin component (rpm)
- `sideSpin` - Sidespin component (rpm, -draw/+fade)
- `spinAxis` - Spin axis tilt (degrees)

#### Club Data
- `clubSpeed` - Clubhead speed at impact (mph/m/s)
- `clubPath` - Swing path direction (degrees, in-out/out-in)
- `faceAngle` - Clubface orientation at impact (degrees)
- `faceToPath` - Face angle relative to path (degrees)
- `attackAngle` - Vertical attack angle (degrees, up/down)
- `dynamicLoft` - Effective loft at impact (degrees)

#### Impact Data
- `smashFactor` - Energy transfer efficiency (ball speed / club speed)
- `impactLocation` - Strike location on face (horizontal/vertical)

#### Flight Data
- `carryDistance` - Aerial distance (yards/meters)
- `totalDistance` - Total distance including roll (yards/meters)
- `maxHeight` - Peak trajectory height (yards/meters)
- `landingAngle` - Descent angle (degrees)
- `hangTime` - Time in air (seconds)
- `curvature` - Shot curve amount (yards/meters, -draw/+fade)

#### Environmental
- `temperature`, `altitude`, `humidity`, `windSpeed`, `windDirection`

#### Context
- `shotType` - enum ['full', 'partial', 'chip', 'pitch', 'punch', 'flop', 'other']
- `targetDistance` - Intended distance
- `shotQuality` - enum ['excellent', 'good', 'average', 'poor', 'mishit']
- `notes` - Additional notes

**Methods**:
- `calculateDeviation()` - Compare actual vs target distance
- `GolfShot.getAverageStats(userId, clubId)` - Get average statistics

**Indexes**:
- `userId + createdAt`
- `sessionId + createdAt`
- `clubId + createdAt`
- `shotQuality`
- `tags`

### 4. Session
**Location**: `server/models/Session.js`

Groups shots into practice sessions with goals, summaries, and analytics.

**Key Fields**:
- `userId` - Owner reference
- `name` - Session name
- `sessionType` - enum ['practice', 'fitting', 'lesson', 'tournament', 'casual_play', 'warmup', 'testing']
- `location` - Facility location
- `startTime`, `endTime`, `duration` - Session timing
- `goals[]` - Session objectives
- `focusAreas[]` - What to work on
- `totalShots` - Number of shots taken

**Summary Statistics**:
- `bestShot` - Reference to best shot
- `averageCarryDistance`, `averageClubSpeed`, `averageBallSpeed`, `averageSmashFactor`
- `consistency` - Standard deviation metric
- `qualityDistribution` - Shot quality breakdown

**Methods**:
- `updateSummary()` - Recalculate session statistics from shots
- `Session.getUserHistory(userId, limit)` - Get recent sessions
- `Session.getSessionStats(userId, dateRange)` - Aggregate statistics

**Indexes**:
- `userId + startTime`
- `sessionType`
- `status`
- `tags`

### 5. Club
**Location**: `server/models/Club.js`

Equipment management with specifications and performance tracking.

**Key Fields**:

#### Basic Info
- `name`, `clubType`, `clubNumber`, `loft`, `lie`, `length`

#### Manufacturer
- `manufacturer.brand`, `manufacturer.model`, `manufacturer.year`

#### Shaft
- `shaft.brand`, `shaft.model`, `shaft.flex`, `shaft.weight`, `shaft.kickPoint`

#### Grip
- `grip.brand`, `grip.model`, `grip.size`, `grip.weight`

#### Status
- `status` - enum ['active', 'backup', 'retired', 'loaned', 'repair']
- `currentCondition` - enum ['excellent', 'good', 'fair', 'poor', 'needs_repair']
- `inBag` - Currently in bag
- `bagPosition` - Position in bag (1-14)

#### Statistics (calculated from shots)
- `statistics.totalShots`
- `statistics.averageDistance`, `averageCarryDistance`
- `statistics.averageClubSpeed`, `averageBallSpeed`, `averageSmashFactor`
- `statistics.distanceStdDev` - Consistency metric

**Methods**:
- `updateStatistics()` - Recalculate club statistics from shots
- `Club.getUserBag(userId)` - Get clubs in bag
- `Club.analyzeGapping(userId)` - Analyze distance gaps between clubs
- `Club.suggestClubForDistance(userId, targetDistance)` - Club selection helper

**Indexes**:
- `userId + clubType`
- `userId + inBag`
- `userId + status`
- `favorite`

### 6. Analysis
**Location**: `server/models/Analysis.js`

Stores analysis results, AI insights, and recommendations.

**Key Fields**:

#### Metadata
- `name`, `description`, `analysisType`
- `analysisType` - enum ['variable_isolation', 'trend_analysis', 'comparison', 'session_summary', 'club_performance', 'swing_changes', 'consistency_analysis', 'distance_gapping', 'custom']

#### Scope
- `scope.dateRange` - Time period
- `scope.sessions[]` - Specific sessions
- `scope.clubs[]` - Specific clubs
- `scope.shotFilters` - Quality, type, tags filters

#### Variables
- `variables[]` - Variables being analyzed
- `isolatedVariable` - Primary variable isolated
- `dependentVariable` - Outcome variable

#### Results
- `results.summary` - Statistical summary (mean, median, stdDev, etc.)
- `results.correlation` - Correlation coefficient, significance
- `results.regression` - Linear regression results
- `results.trend` - Trend direction and confidence
- `results.comparison` - A/B test or before/after comparison
- `results.distribution` - Histogram and quartile data

#### Insights
- `insights[]` - AI-generated observations
  - `type` - enum ['strength', 'weakness', 'opportunity', 'recommendation', 'observation']
  - `confidence` - 0-100 score
  - `generatedBy` - enum ['ai', 'manual', 'system']

#### Recommendations
- `recommendations[]` - Actionable suggestions
  - `category` - enum ['technique', 'equipment', 'practice', 'strategy', 'other']
  - `priority` - enum ['high', 'medium', 'low']

**Methods**:
- `addInsight(insight)` - Add new insight
- `addRecommendation(recommendation)` - Add new recommendation
- `complete()` - Mark analysis as completed
- `Analysis.getRecentAnalyses(userId, limit)` - Get recent analyses
- `Analysis.getByType(userId, analysisType)` - Filter by type
- `Analysis.getFeaturedInsights(userId, limit)` - Top insights across all analyses

**Indexes**:
- `userId + createdAt`
- `analysisType`
- `status`
- `scope.sessions`
- `scope.clubs`
- `tags`

### 7. Variable
**Location**: `server/models/Variable.js`

Defines trackable variables for isolation and analysis.

**Key Fields**:

#### Definition
- `name` - Internal name (e.g., "ballSpeed")
- `displayName` - User-facing name (e.g., "Ball Speed")
- `description` - Variable description
- `category` - enum ['ball_flight', 'club_data', 'impact', 'environmental', 'technique', 'equipment', 'physical', 'mental', 'custom']

#### Type
- `variableType` - enum ['continuous', 'discrete', 'categorical', 'binary', 'ordinal']
- `dataType` - enum ['number', 'string', 'boolean', 'enum']

#### Source
- `sourceField` - Field name in source model
- `sourceModel` - Model name (default: 'GolfShot')
- `isCalculated` - Whether variable is derived
- `calculationFormula` - Formula for calculated variables
- `dependsOn[]` - Dependencies for calculated variables

#### Constraints
- `constraints.min`, `constraints.max` - Value range
- `constraints.unit` - Measurement unit
- `constraints.precision` - Decimal places
- `constraints.allowedValues[]` - For enums

#### Statistics (calculated)
- `statistics.mean`, `median`, `mode`, `stdDev`, `min`, `max`, `range`, `sampleSize`

#### Isolation Settings
- `isolationSettings.canBeIsolated` - Whether variable can be isolated
- `isolationSettings.idealRange` - Optimal range
- `isolationSettings.tolerance` - Acceptable variation
- `isolationSettings.toleranceType` - enum ['percentage', 'absolute']

#### Correlations
- `correlations[]` - Tracked correlations with other variables
  - `variable` - Reference to correlated variable
  - `coefficient` - Correlation coefficient (-1 to 1)
  - `strength` - enum ['very_weak', 'weak', 'moderate', 'strong', 'very_strong']

**Methods**:
- `updateStatistics()` - Recalculate statistics from shot data
- `calculateCorrelation(otherVariable)` - Calculate correlation coefficient
- `recordUsage()` - Track variable usage in analyses
- `Variable.getStandardVariables()` - Get built-in variables
- `Variable.getUserVariables(userId)` - Get custom variables
- `Variable.getByCategory(userId, category)` - Filter by category
- `Variable.getPopular(userId, limit)` - Most used variables
- `Variable.search(userId, query)` - Search variables

**Indexes**:
- `userId + name` (unique)
- `category`
- `variableType`
- `isStandard`
- `isActive`
- `usageStats.popularity`

## Relationships

```
User
├── GolfShot (one-to-many)
├── Session (one-to-many)
├── Club (one-to-many)
├── Analysis (one-to-many)
└── Variable (one-to-many)

Session
└── GolfShot (one-to-many)

Club
└── GolfShot (one-to-many)

Analysis
├── Session (many-to-many)
├── Club (many-to-many)
└── Variable (many-to-many)

GolfShot
├── Session (many-to-one)
└── Club (many-to-one)
```

## Standard Variables

The system comes with 12 pre-configured standard variables (see `server/seeds/standardVariables.js`):

**Ball Flight**: ballSpeed, launchAngle, spinRate, carryDistance
**Club Data**: clubSpeed, clubPath, faceAngle, attackAngle
**Impact**: smashFactor, dynamicLoft
**Environmental**: temperature, altitude

## Database Initialization

```bash
# Initialize database with indexes and seed data
node server/scripts/initDatabase.js
```

This script will:
1. Connect to MongoDB
2. Create all indexes
3. Seed standard variables for existing users
4. Display database statistics

## Usage Examples

### Creating a Golf Shot

```javascript
import { GolfShot } from './models/index.js';

const shot = await GolfShot.create({
    userId: user._id,
    sessionId: session._id,
    clubId: club._id,
    ballSpeed: 167.3,
    launchAngle: 12.4,
    spinRate: 2890,
    clubSpeed: 112.5,
    clubPath: -2.1,
    faceAngle: -1.3,
    attackAngle: -3.2,
    smashFactor: 1.49,
    carryDistance: 278.5,
    shotQuality: 'excellent',
    launchMonitorType: 'trackman'
});
```

### Creating and Updating a Session

```javascript
import { Session } from './models/index.js';

const session = await Session.create({
    userId: user._id,
    name: 'Driver Practice',
    sessionType: 'practice',
    focusAreas: ['distance', 'consistency'],
    goals: ['Increase average ball speed', 'Reduce spin rate']
});

// After adding shots
await session.updateSummary();
```

### Analyzing Club Performance

```javascript
import { Club } from './models/index.js';

const club = await Club.findById(clubId);
await club.updateStatistics();

// Analyze distance gapping
const gapping = await Club.analyzeGapping(userId);
console.log(gapping.gaps); // Gaps between clubs
console.log(gapping.averageGap); // Average gap

// Suggest club for distance
const suggestion = await Club.suggestClubForDistance(userId, 175);
console.log(suggestion.club); // Best club for 175 yards
```

### Creating an Analysis

```javascript
import { Analysis } from './models/index.js';

const analysis = await Analysis.create({
    userId: user._id,
    name: 'Launch Angle Impact on Distance',
    analysisType: 'variable_isolation',
    scope: {
        dateRange: {
            start: new Date('2024-01-01'),
            end: new Date('2024-03-31')
        },
        clubs: [driverId]
    },
    isolatedVariable: launchAngleVariableId,
    dependentVariable: {
        name: 'Carry Distance',
        field: 'carryDistance'
    },
    status: 'processing'
});

// Add insights
await analysis.addInsight({
    type: 'strength',
    title: 'Optimal Launch Angle Found',
    description: 'Peak distance achieved at 12-14 degree launch angle',
    priority: 'high',
    confidence: 92,
    generatedBy: 'ai'
});

// Complete analysis
await analysis.complete();
```

### Working with Variables

```javascript
import { Variable } from './models/index.js';

// Get standard variables
const standardVars = await Variable.getStandardVariables();

// Create custom variable
const customVar = await Variable.create({
    userId: user._id,
    name: 'gripPressure',
    displayName: 'Grip Pressure',
    description: 'Self-rated grip pressure on scale 1-10',
    category: 'technique',
    variableType: 'discrete',
    dataType: 'number',
    constraints: {
        min: 1,
        max: 10,
        unit: 'rating'
    }
});

// Update statistics
await customVar.updateStatistics();

// Calculate correlation
const ballSpeedVar = await Variable.findOne({ name: 'ballSpeed' });
const correlation = await customVar.calculateCorrelation(ballSpeedVar);
console.log(correlation.coefficient); // -0.65 (example: lighter grip = more speed)
```

## Performance Considerations

1. **Indexes**: All models have appropriate indexes for common query patterns
2. **Aggregation**: Use MongoDB aggregation pipeline for complex analytics
3. **Pagination**: Always use pagination for large result sets
4. **Selective Population**: Only populate references when needed
5. **Lean Queries**: Use `.lean()` for read-only operations

## Extending the Schema

### Adding a New Field to GolfShot

1. Add field to schema in `server/models/GolfShot.js`
2. Update relevant methods if needed
3. Run database migration if needed
4. Update documentation

### Creating a Custom Variable Type

1. Create Variable document with `isStandard: false`
2. Set appropriate `category`, `variableType`, and `dataType`
3. Define `sourceField` or `calculationFormula`
4. Set `isolationSettings` as needed

## Testing

```javascript
// Example test for GolfShot model
import { GolfShot } from './models/index.js';

describe('GolfShot Model', () => {
    it('should calculate deviation from target', async () => {
        const shot = new GolfShot({
            targetDistance: 250,
            carryDistance: 255
        });

        const deviation = shot.calculateDeviation();
        expect(deviation.distance).toBe(5);
        expect(deviation.percentage).toBe('2.00');
    });
});
```

## Migration Guide

When upgrading from older versions, run the initialization script to add new indexes and seed any new standard variables:

```bash
node server/scripts/initDatabase.js
```

## Support

For questions or issues with the database schema, please open an issue in the repository.
