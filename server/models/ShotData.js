import mongoose from 'mongoose';

const shotDataSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        club: {
            type: String,
            required: true,
            enum: ['Driver', '3W', '5W', '7W', '2H', '3H', '4H', '5H', '3I', '4I', '5I', '6I', '7I', '8I', '9I', 'PW', 'GW', 'SW', 'LW']
        },
        // Club Data
        clubSpeed: {
            type: Number,
            required: true // mph
        },
        attackAngle: {
            type: Number // degrees (negative = downward, positive = upward)
        },
        clubPath: {
            type: Number // degrees (negative = in-to-out, positive = out-to-in)
        },
        faceAngle: {
            type: Number // degrees (negative = closed, positive = open)
        },
        faceToPath: {
            type: Number // degrees
        },
        dynamicLoft: {
            type: Number // degrees
        },
        // Ball Data
        ballSpeed: {
            type: Number,
            required: true // mph
        },
        smashFactor: {
            type: Number // ball speed / club speed
        },
        launchAngle: {
            type: Number // degrees
        },
        launchDirection: {
            type: Number // degrees
        },
        spinRate: {
            type: Number // rpm
        },
        spinAxis: {
            type: Number // degrees
        },
        // Flight Data
        carryDistance: {
            type: Number // yards
        },
        totalDistance: {
            type: Number // yards
        },
        maxHeight: {
            type: Number // yards
        },
        landingAngle: {
            type: Number // degrees
        },
        hangTime: {
            type: Number // seconds
        },
        // Dispersion
        offline: {
            type: Number // yards (negative = left, positive = right)
        },
        // Environmental
        temperature: {
            type: Number // Fahrenheit
        },
        altitude: {
            type: Number // feet
        },
        wind: {
            speed: Number, // mph
            direction: Number // degrees
        },
        // Quality Metrics
        quality: {
            type: String,
            enum: ['excellent', 'good', 'average', 'poor'],
            default: 'average'
        },
        notes: {
            type: String,
            maxlength: 500
        }
    },
    {
        timestamps: true
    }
);

// Indexes for efficient querying
shotDataSchema.index({ userId: 1, club: 1, createdAt: -1 });
shotDataSchema.index({ userId: 1, quality: 1 });
shotDataSchema.index({ userId: 1, createdAt: -1 });

// Calculate smash factor if not provided
shotDataSchema.pre('save', function (next) {
    if (this.ballSpeed && this.clubSpeed && !this.smashFactor) {
        this.smashFactor = Math.round((this.ballSpeed / this.clubSpeed) * 100) / 100;
    }
    next();
});

// Virtual for efficiency (ball speed / club speed ratio)
shotDataSchema.virtual('efficiency').get(function () {
    return this.smashFactor || (this.ballSpeed / this.clubSpeed);
});

const ShotData = mongoose.model('ShotData', shotDataSchema);

export default ShotData;
