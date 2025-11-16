import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const golfShotSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        sessionId: {
            type: Schema.Types.ObjectId,
            ref: 'Session',
            required: true,
            index: true
        },
        clubId: {
            type: Schema.Types.ObjectId,
            ref: 'Club',
            required: false
        },
        // Ball Data
        ballSpeed: {
            type: Number, // mph or m/s
            required: false
        },
        launchAngle: {
            type: Number, // degrees
            required: false
        },
        launchDirection: {
            type: Number, // degrees (left/right)
            required: false
        },
        spinRate: {
            type: Number, // rpm
            required: false
        },
        backSpin: {
            type: Number, // rpm
            required: false
        },
        sideSpin: {
            type: Number, // rpm (negative = draw, positive = fade)
            required: false
        },
        spinAxis: {
            type: Number, // degrees
            required: false
        },
        // Club Data
        clubSpeed: {
            type: Number, // mph or m/s
            required: false
        },
        clubPath: {
            type: Number, // degrees (in-to-out/out-to-in)
            required: false
        },
        faceAngle: {
            type: Number, // degrees (open/closed at impact)
            required: false
        },
        faceToPath: {
            type: Number, // degrees
            required: false
        },
        attackAngle: {
            type: Number, // degrees (up/down)
            required: false
        },
        dynamicLoft: {
            type: Number, // degrees
            required: false
        },
        // Impact Data
        smashFactor: {
            type: Number, // ball speed / club speed
            required: false
        },
        impactLocation: {
            horizontal: { type: Number }, // inches/mm from center
            vertical: { type: Number } // inches/mm from center
        },
        // Flight Data
        carryDistance: {
            type: Number, // yards or meters
            required: false
        },
        totalDistance: {
            type: Number, // yards or meters
            required: false
        },
        maxHeight: {
            type: Number, // yards or meters
            required: false
        },
        landingAngle: {
            type: Number, // degrees
            required: false
        },
        hangTime: {
            type: Number, // seconds
            required: false
        },
        curvature: {
            type: Number, // yards/meters (negative = draw, positive = fade)
            required: false
        },
        // Environmental Conditions
        temperature: {
            type: Number, // fahrenheit or celsius
            required: false
        },
        altitude: {
            type: Number, // feet or meters
            required: false
        },
        humidity: {
            type: Number, // percentage
            required: false
        },
        windSpeed: {
            type: Number, // mph or m/s
            required: false
        },
        windDirection: {
            type: Number, // degrees
            required: false
        },
        // Shot Context
        shotType: {
            type: String,
            enum: ['full', 'partial', 'chip', 'pitch', 'punch', 'flop', 'other'],
            default: 'full'
        },
        targetDistance: {
            type: Number, // intended distance
            required: false
        },
        shotQuality: {
            type: String,
            enum: ['excellent', 'good', 'average', 'poor', 'mishit'],
            required: false
        },
        notes: {
            type: String,
            trim: true,
            maxLength: 500
        },
        // Metadata
        launchMonitorType: {
            type: String,
            enum: ['trackman', 'gc_quad', 'skytrak', 'flightscope', 'garmin', 'other'],
            required: false
        },
        units: {
            distance: { type: String, enum: ['yards', 'meters'], default: 'yards' },
            speed: { type: String, enum: ['mph', 'ms'], default: 'mph' },
            temperature: { type: String, enum: ['fahrenheit', 'celsius'], default: 'fahrenheit' }
        },
        rawData: {
            type: Schema.Types.Mixed, // Store original JSON from launch monitor
            required: false
        },
        tags: [{
            type: String,
            trim: true
        }]
    },
    {
        timestamps: true
    }
);

// Indexes for common queries
golfShotSchema.index({ userId: 1, createdAt: -1 });
golfShotSchema.index({ sessionId: 1, createdAt: 1 });
golfShotSchema.index({ clubId: 1, createdAt: -1 });
golfShotSchema.index({ shotQuality: 1 });
golfShotSchema.index({ tags: 1 });

// Virtual for calculated efficiency
golfShotSchema.virtual('efficiency').get(function () {
    if (this.carryDistance && this.clubSpeed) {
        return (this.carryDistance / this.clubSpeed).toFixed(2);
    }
    return null;
});

// Instance method to calculate deviation from target
golfShotSchema.methods.calculateDeviation = function () {
    if (this.targetDistance && this.carryDistance) {
        return {
            distance: this.carryDistance - this.targetDistance,
            percentage: ((this.carryDistance - this.targetDistance) / this.targetDistance * 100).toFixed(2)
        };
    }
    return null;
};

// Static method to get average stats for a user
golfShotSchema.statics.getAverageStats = async function (userId, clubId = null) {
    const match = clubId ? { userId, clubId } : { userId };

    return this.aggregate([
        { $match: match },
        {
            $group: {
                _id: null,
                avgBallSpeed: { $avg: '$ballSpeed' },
                avgClubSpeed: { $avg: '$clubSpeed' },
                avgCarryDistance: { $avg: '$carryDistance' },
                avgSmashFactor: { $avg: '$smashFactor' },
                avgLaunchAngle: { $avg: '$launchAngle' },
                avgSpinRate: { $avg: '$spinRate' },
                totalShots: { $sum: 1 }
            }
        }
    ]);
};

export default model('GolfShot', golfShotSchema);
