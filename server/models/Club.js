import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const clubSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        // Basic Club Information
        name: {
            type: String,
            required: true,
            trim: true,
            maxLength: 100
        },
        clubType: {
            type: String,
            enum: [
                'driver',
                'fairway_wood',
                'hybrid',
                'iron',
                'wedge',
                'putter',
                'utility',
                'other'
            ],
            required: true
        },
        // Club Specifications
        clubNumber: {
            type: String, // e.g., "3", "5", "7", "PW", "SW", "LW"
            trim: true
        },
        loft: {
            type: Number, // degrees
            required: false
        },
        lie: {
            type: Number, // degrees
            required: false
        },
        length: {
            type: Number, // inches
            required: false
        },
        swingWeight: {
            type: String, // e.g., "D2", "D3"
            trim: true
        },
        totalWeight: {
            type: Number, // grams
            required: false
        },
        // Manufacturer Information
        manufacturer: {
            brand: { type: String, trim: true },
            model: { type: String, trim: true },
            year: { type: Number }
        },
        // Shaft Information
        shaft: {
            brand: { type: String, trim: true },
            model: { type: String, trim: true },
            flex: {
                type: String,
                enum: ['extra_stiff', 'stiff', 'regular', 'senior', 'ladies', 'junior', 'other']
            },
            weight: { type: Number }, // grams
            length: { type: Number }, // inches
            torque: { type: Number }, // degrees
            kickPoint: {
                type: String,
                enum: ['low', 'mid', 'high']
            }
        },
        // Grip Information
        grip: {
            brand: { type: String, trim: true },
            model: { type: String, trim: true },
            size: {
                type: String,
                enum: ['undersize', 'standard', 'midsize', 'oversize', 'jumbo']
            },
            weight: { type: Number } // grams
        },
        // Customization and Adjustments
        adjustments: {
            loftAdjustment: { type: Number }, // +/- degrees
            lieAdjustment: { type: Number }, // +/- degrees
            weightSettings: { type: String, trim: true },
            notes: { type: String, trim: true, maxLength: 500 }
        },
        // Purchase Information
        purchaseInfo: {
            date: { type: Date },
            price: { type: Number },
            condition: {
                type: String,
                enum: ['new', 'like_new', 'good', 'fair', 'poor']
            },
            retailer: { type: String, trim: true }
        },
        // Status and Condition
        status: {
            type: String,
            enum: ['active', 'backup', 'retired', 'loaned', 'repair'],
            default: 'active'
        },
        currentCondition: {
            type: String,
            enum: ['excellent', 'good', 'fair', 'poor', 'needs_repair'],
            default: 'good'
        },
        lastMaintenance: {
            type: Date
        },
        // Performance Statistics (calculated from shots)
        statistics: {
            totalShots: { type: Number, default: 0 },
            averageDistance: { type: Number },
            averageCarryDistance: { type: Number },
            averageClubSpeed: { type: Number },
            averageBallSpeed: { type: Number },
            averageSmashFactor: { type: Number },
            averageLaunchAngle: { type: Number },
            averageSpinRate: { type: Number },
            distanceStdDev: { type: Number }, // consistency metric
            lastUpdated: { type: Date }
        },
        // Distance Gapping
        expectedCarryDistance: {
            type: Number, // yards
            required: false
        },
        expectedTotalDistance: {
            type: Number, // yards
            required: false
        },
        // Notes and Custom Fields
        notes: {
            type: String,
            trim: true,
            maxLength: 1000
        },
        favorite: {
            type: Boolean,
            default: false
        },
        inBag: {
            type: Boolean,
            default: true
        },
        bagPosition: {
            type: Number, // order in bag
            min: 1,
            max: 14
        },
        // Images
        images: [{
            url: { type: String },
            description: { type: String, trim: true }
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
clubSchema.index({ userId: 1, clubType: 1 });
clubSchema.index({ userId: 1, inBag: 1 });
clubSchema.index({ userId: 1, status: 1 });
clubSchema.index({ favorite: 1 });

// Virtual for full club name
clubSchema.virtual('fullName').get(function () {
    if (this.clubNumber) {
        return `${this.clubNumber} ${this.name}`;
    }
    return this.name;
});

// Virtual for manufacturer full name
clubSchema.virtual('manufacturerName').get(function () {
    if (this.manufacturer.brand && this.manufacturer.model) {
        return `${this.manufacturer.brand} ${this.manufacturer.model}`;
    }
    return this.manufacturer.brand || this.name;
});

// Instance method to update statistics
clubSchema.methods.updateStatistics = async function () {
    const GolfShot = mongoose.model('GolfShot');

    const shots = await GolfShot.find({ clubId: this._id });

    if (shots.length === 0) {
        this.statistics.totalShots = 0;
        return this.save();
    }

    this.statistics.totalShots = shots.length;

    // Calculate averages for various metrics
    const metrics = [
        { field: 'carryDistance', statField: 'averageCarryDistance' },
        { field: 'totalDistance', statField: 'averageDistance' },
        { field: 'clubSpeed', statField: 'averageClubSpeed' },
        { field: 'ballSpeed', statField: 'averageBallSpeed' },
        { field: 'smashFactor', statField: 'averageSmashFactor' },
        { field: 'launchAngle', statField: 'averageLaunchAngle' },
        { field: 'spinRate', statField: 'averageSpinRate' }
    ];

    metrics.forEach(({ field, statField }) => {
        const validShots = shots.filter(s => s[field] != null);
        if (validShots.length > 0) {
            const sum = validShots.reduce((total, shot) => total + shot[field], 0);
            this.statistics[statField] = sum / validShots.length;
        }
    });

    // Calculate standard deviation for carry distance (consistency)
    const validCarryShots = shots.filter(s => s.carryDistance != null);
    if (validCarryShots.length > 1) {
        const mean = this.statistics.averageCarryDistance;
        const variance = validCarryShots.reduce((sum, s) => sum + Math.pow(s.carryDistance - mean, 2), 0) / validCarryShots.length;
        this.statistics.distanceStdDev = Math.sqrt(variance);
    }

    this.statistics.lastUpdated = new Date();

    return this.save();
};

// Static method to get user's bag
clubSchema.statics.getUserBag = async function (userId) {
    return this.find({ userId, inBag: true, status: 'active' })
        .sort({ bagPosition: 1, clubType: 1 })
        .lean();
};

// Static method to analyze distance gapping
clubSchema.statics.analyzeGapping = async function (userId) {
    const clubs = await this.find({
        userId,
        inBag: true,
        status: 'active',
        'statistics.averageCarryDistance': { $exists: true }
    })
        .sort({ 'statistics.averageCarryDistance': -1 })
        .select('name clubType clubNumber statistics.averageCarryDistance')
        .lean();

    const gaps = [];
    for (let i = 0; i < clubs.length - 1; i++) {
        gaps.push({
            longerClub: clubs[i].name,
            shorterClub: clubs[i + 1].name,
            gap: clubs[i].statistics.averageCarryDistance - clubs[i + 1].statistics.averageCarryDistance,
            longerDistance: clubs[i].statistics.averageCarryDistance,
            shorterDistance: clubs[i + 1].statistics.averageCarryDistance
        });
    }

    return {
        clubs,
        gaps,
        averageGap: gaps.length > 0 ? gaps.reduce((sum, g) => sum + g.gap, 0) / gaps.length : 0
    };
};

// Static method to suggest club for distance
clubSchema.statics.suggestClubForDistance = async function (userId, targetDistance) {
    const clubs = await this.find({
        userId,
        inBag: true,
        status: 'active',
        'statistics.averageCarryDistance': { $exists: true }
    })
        .select('name clubType clubNumber statistics.averageCarryDistance')
        .lean();

    let closestClub = null;
    let smallestDiff = Infinity;

    clubs.forEach(club => {
        const diff = Math.abs(club.statistics.averageCarryDistance - targetDistance);
        if (diff < smallestDiff) {
            smallestDiff = diff;
            closestClub = club;
        }
    });

    return {
        club: closestClub,
        difference: smallestDiff,
        expectedDistance: closestClub?.statistics.averageCarryDistance
    };
};

export default model('Club', clubSchema);
