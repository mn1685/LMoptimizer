import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const sessionSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        name: {
            type: String,
            required: true,
            trim: true,
            maxLength: 200
        },
        sessionType: {
            type: String,
            enum: ['practice', 'fitting', 'lesson', 'tournament', 'casual_play', 'warmup', 'testing'],
            default: 'practice'
        },
        location: {
            type: String,
            trim: true,
            maxLength: 200
        },
        facility: {
            name: { type: String, trim: true },
            type: {
                type: String,
                enum: ['indoor', 'outdoor', 'simulator', 'driving_range', 'course']
            }
        },
        startTime: {
            type: Date,
            required: true,
            default: Date.now
        },
        endTime: {
            type: Date
        },
        duration: {
            type: Number // minutes, calculated from start/end time
        },
        // Session Goals and Focus
        goals: [{
            type: String,
            trim: true
        }],
        focusAreas: [{
            type: String,
            enum: ['distance', 'accuracy', 'consistency', 'spin_control', 'trajectory', 'short_game', 'specific_club'],
            trim: true
        }],
        // Statistics
        totalShots: {
            type: Number,
            default: 0
        },
        clubsUsed: [{
            type: Schema.Types.ObjectId,
            ref: 'Club'
        }],
        // Session Summary
        summary: {
            bestShot: {
                type: Schema.Types.ObjectId,
                ref: 'GolfShot'
            },
            averageCarryDistance: { type: Number },
            averageClubSpeed: { type: Number },
            averageBallSpeed: { type: Number },
            averageSmashFactor: { type: Number },
            consistency: { type: Number }, // standard deviation or similar metric
            qualityDistribution: {
                excellent: { type: Number, default: 0 },
                good: { type: Number, default: 0 },
                average: { type: Number, default: 0 },
                poor: { type: Number, default: 0 },
                mishit: { type: Number, default: 0 }
            }
        },
        // Environmental Conditions
        weather: {
            temperature: { type: Number },
            humidity: { type: Number },
            windSpeed: { type: Number },
            conditions: {
                type: String,
                enum: ['sunny', 'cloudy', 'rainy', 'windy', 'indoor']
            }
        },
        // Equipment and Setup
        ballType: {
            type: String,
            trim: true
        },
        matType: {
            type: String,
            enum: ['grass', 'mat', 'simulator', 'other']
        },
        // Notes and Observations
        notes: {
            type: String,
            trim: true,
            maxLength: 2000
        },
        keyLearnings: [{
            type: String,
            trim: true
        }],
        // Instructor/Coach Information (if applicable)
        instructor: {
            name: { type: String, trim: true },
            notes: { type: String, trim: true }
        },
        // Data Quality
        dataQuality: {
            type: String,
            enum: ['excellent', 'good', 'fair', 'poor'],
            default: 'good'
        },
        // Status
        status: {
            type: String,
            enum: ['active', 'completed', 'abandoned'],
            default: 'active'
        },
        // Sharing and Privacy
        isPublic: {
            type: Boolean,
            default: false
        },
        sharedWith: [{
            type: Schema.Types.ObjectId,
            ref: 'User'
        }],
        tags: [{
            type: String,
            trim: true
        }]
    },
    {
        timestamps: true
    }
);

// Indexes
sessionSchema.index({ userId: 1, startTime: -1 });
sessionSchema.index({ sessionType: 1 });
sessionSchema.index({ status: 1 });
sessionSchema.index({ tags: 1 });

// Virtual for session duration if not set
sessionSchema.virtual('calculatedDuration').get(function () {
    if (this.duration) return this.duration;
    if (this.endTime && this.startTime) {
        return Math.round((this.endTime - this.startTime) / 60000); // minutes
    }
    return null;
});

// Pre-save middleware to calculate duration
sessionSchema.pre('save', function (next) {
    if (this.endTime && this.startTime && !this.duration) {
        this.duration = Math.round((this.endTime - this.startTime) / 60000);
    }
    next();
});

// Instance method to update session summary
sessionSchema.methods.updateSummary = async function () {
    const GolfShot = mongoose.model('GolfShot');

    const shots = await GolfShot.find({ sessionId: this._id });

    if (shots.length === 0) {
        this.totalShots = 0;
        return this.save();
    }

    this.totalShots = shots.length;

    // Calculate averages
    const validCarryShots = shots.filter(s => s.carryDistance);
    const validClubSpeedShots = shots.filter(s => s.clubSpeed);
    const validBallSpeedShots = shots.filter(s => s.ballSpeed);
    const validSmashFactorShots = shots.filter(s => s.smashFactor);

    if (validCarryShots.length > 0) {
        this.summary.averageCarryDistance = validCarryShots.reduce((sum, s) => sum + s.carryDistance, 0) / validCarryShots.length;
    }
    if (validClubSpeedShots.length > 0) {
        this.summary.averageClubSpeed = validClubSpeedShots.reduce((sum, s) => sum + s.clubSpeed, 0) / validClubSpeedShots.length;
    }
    if (validBallSpeedShots.length > 0) {
        this.summary.averageBallSpeed = validBallSpeedShots.reduce((sum, s) => sum + s.ballSpeed, 0) / validBallSpeedShots.length;
    }
    if (validSmashFactorShots.length > 0) {
        this.summary.averageSmashFactor = validSmashFactorShots.reduce((sum, s) => sum + s.smashFactor, 0) / validSmashFactorShots.length;
    }

    // Quality distribution
    shots.forEach(shot => {
        if (shot.shotQuality) {
            this.summary.qualityDistribution[shot.shotQuality] = (this.summary.qualityDistribution[shot.shotQuality] || 0) + 1;
        }
    });

    // Find best shot (highest smash factor)
    const bestShot = shots.reduce((best, shot) => {
        if (!best || (shot.smashFactor && shot.smashFactor > (best.smashFactor || 0))) {
            return shot;
        }
        return best;
    }, null);

    if (bestShot) {
        this.summary.bestShot = bestShot._id;
    }

    // Calculate consistency (standard deviation of carry distance)
    if (validCarryShots.length > 1) {
        const mean = this.summary.averageCarryDistance;
        const variance = validCarryShots.reduce((sum, s) => sum + Math.pow(s.carryDistance - mean, 2), 0) / validCarryShots.length;
        this.summary.consistency = Math.sqrt(variance);
    }

    // Get unique clubs used
    const uniqueClubs = [...new Set(shots.filter(s => s.clubId).map(s => s.clubId.toString()))];
    this.clubsUsed = uniqueClubs;

    return this.save();
};

// Static method to get user's session history
sessionSchema.statics.getUserHistory = async function (userId, limit = 10) {
    return this.find({ userId })
        .sort({ startTime: -1 })
        .limit(limit)
        .populate('clubsUsed')
        .populate('summary.bestShot');
};

// Static method to get session statistics
sessionSchema.statics.getSessionStats = async function (userId, dateRange = {}) {
    const match = { userId, status: 'completed' };

    if (dateRange.start) {
        match.startTime = { $gte: new Date(dateRange.start) };
    }
    if (dateRange.end) {
        match.startTime = match.startTime || {};
        match.startTime.$lte = new Date(dateRange.end);
    }

    return this.aggregate([
        { $match: match },
        {
            $group: {
                _id: null,
                totalSessions: { $sum: 1 },
                totalShots: { $sum: '$totalShots' },
                avgSessionDuration: { $avg: '$duration' },
                avgShotsPerSession: { $avg: '$totalShots' },
                totalDuration: { $sum: '$duration' }
            }
        }
    ]);
};

export default model('Session', sessionSchema);
