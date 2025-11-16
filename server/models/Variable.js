import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const variableSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        // Variable Definition
        name: {
            type: String,
            required: true,
            trim: true,
            maxLength: 100
        },
        displayName: {
            type: String,
            trim: true,
            maxLength: 100
        },
        description: {
            type: String,
            trim: true,
            maxLength: 500
        },
        category: {
            type: String,
            enum: [
                'ball_flight',
                'club_data',
                'impact',
                'environmental',
                'technique',
                'equipment',
                'physical',
                'mental',
                'custom'
            ],
            required: true
        },
        // Variable Type and Properties
        variableType: {
            type: String,
            enum: ['continuous', 'discrete', 'categorical', 'binary', 'ordinal'],
            required: true
        },
        dataType: {
            type: String,
            enum: ['number', 'string', 'boolean', 'enum'],
            required: true
        },
        // Mapping to Data Source
        sourceField: {
            type: String, // field name in GolfShot model (e.g., "ballSpeed", "clubPath")
            required: false
        },
        sourceModel: {
            type: String, // model name (e.g., "GolfShot", "Club", "Session")
            default: 'GolfShot'
        },
        // For calculated/derived variables
        isCalculated: {
            type: Boolean,
            default: false
        },
        calculationFormula: {
            type: String, // JavaScript expression or formula
            trim: true
        },
        calculationFunction: {
            type: String, // name of a predefined calculation function
            trim: true
        },
        dependsOn: [{
            type: Schema.Types.ObjectId,
            ref: 'Variable'
        }],
        // Value Constraints
        constraints: {
            min: { type: Number },
            max: { type: Number },
            allowedValues: [{ type: Schema.Types.Mixed }],
            unit: { type: String, trim: true }, // e.g., "mph", "degrees", "yards"
            precision: { type: Number } // decimal places
        },
        // Statistical Properties
        statistics: {
            mean: { type: Number },
            median: { type: Number },
            mode: { type: Schema.Types.Mixed },
            stdDev: { type: Number },
            min: { type: Number },
            max: { type: Number },
            range: { type: Number },
            sampleSize: { type: Number },
            lastCalculated: { type: Date }
        },
        // Isolation Settings
        isolationSettings: {
            // For controlling which variable to isolate
            canBeIsolated: {
                type: Boolean,
                default: true
            },
            // Ideal range for isolation
            idealRange: {
                min: { type: Number },
                max: { type: Number }
            },
            // Tolerance for "similar" values when isolating
            tolerance: {
                type: Number, // percentage or absolute value
                default: 5
            },
            toleranceType: {
                type: String,
                enum: ['percentage', 'absolute'],
                default: 'percentage'
            }
        },
        // Correlation Tracking
        correlations: [{
            variable: {
                type: Schema.Types.ObjectId,
                ref: 'Variable'
            },
            coefficient: { type: Number }, // -1 to 1
            strength: {
                type: String,
                enum: ['very_weak', 'weak', 'moderate', 'strong', 'very_strong']
            },
            lastCalculated: { type: Date }
        }],
        // Impact on Performance
        performanceImpact: {
            rating: {
                type: String,
                enum: ['critical', 'high', 'medium', 'low', 'minimal'],
                default: 'medium'
            },
            notes: { type: String, trim: true }
        },
        // Visualization Preferences
        visualization: {
            defaultChartType: {
                type: String,
                enum: ['line', 'bar', 'scatter', 'histogram', 'box_plot', 'heatmap']
            },
            color: { type: String }, // hex color code
            displayOrder: { type: Number }
        },
        // Metadata
        isStandard: {
            type: Boolean,
            default: false // true for built-in variables, false for custom
        },
        isActive: {
            type: Boolean,
            default: true
        },
        trackingEnabled: {
            type: Boolean,
            default: true
        },
        // Usage Statistics
        usageStats: {
            analysisCount: { type: Number, default: 0 },
            lastUsed: { type: Date },
            popularity: { type: Number, default: 0 } // 0-100 score
        },
        // Documentation
        documentation: {
            definition: { type: String, trim: true },
            howToMeasure: { type: String, trim: true },
            howToImprove: { type: String, trim: true },
            commonMistakes: { type: String, trim: true },
            relatedVariables: [{
                type: Schema.Types.ObjectId,
                ref: 'Variable'
            }]
        },
        tags: [{
            type: String,
            trim: true
        }],
        notes: {
            type: String,
            trim: true,
            maxLength: 1000
        }
    },
    {
        timestamps: true
    }
);

// Indexes
variableSchema.index({ userId: 1, name: 1 }, { unique: true });
variableSchema.index({ category: 1 });
variableSchema.index({ variableType: 1 });
variableSchema.index({ isStandard: 1 });
variableSchema.index({ isActive: 1 });
variableSchema.index({ 'usageStats.popularity': -1 });

// Virtual for effective name
variableSchema.virtual('effectiveName').get(function () {
    return this.displayName || this.name;
});

// Virtual for unit display
variableSchema.virtual('valueWithUnit').get(function () {
    return (value) => {
        if (this.constraints.unit) {
            return `${value} ${this.constraints.unit}`;
        }
        return value;
    };
});

// Instance method to update statistics
variableSchema.methods.updateStatistics = async function () {
    const GolfShot = mongoose.model('GolfShot');

    if (!this.sourceField) {
        return this;
    }

    const shots = await GolfShot.find({
        userId: this.userId,
        [this.sourceField]: { $exists: true, $ne: null }
    }).select(this.sourceField);

    if (shots.length === 0) {
        this.statistics.sampleSize = 0;
        return this.save();
    }

    const values = shots.map(shot => shot[this.sourceField]).filter(v => v != null);

    // Calculate statistics
    this.statistics.sampleSize = values.length;
    this.statistics.mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    this.statistics.min = Math.min(...values);
    this.statistics.max = Math.max(...values);
    this.statistics.range = this.statistics.max - this.statistics.min;

    // Median
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    this.statistics.median = sorted.length % 2 === 0
        ? (sorted[mid - 1] + sorted[mid]) / 2
        : sorted[mid];

    // Standard deviation
    const variance = values.reduce((sum, v) => sum + Math.pow(v - this.statistics.mean, 2), 0) / values.length;
    this.statistics.stdDev = Math.sqrt(variance);

    // Mode (for discrete/categorical)
    if (this.variableType === 'discrete' || this.variableType === 'categorical') {
        const frequency = {};
        values.forEach(v => {
            frequency[v] = (frequency[v] || 0) + 1;
        });
        const maxFreq = Math.max(...Object.values(frequency));
        this.statistics.mode = Object.keys(frequency).find(key => frequency[key] === maxFreq);
    }

    this.statistics.lastCalculated = new Date();

    return this.save();
};

// Instance method to calculate correlation with another variable
variableSchema.methods.calculateCorrelation = async function (otherVariable) {
    const GolfShot = mongoose.model('GolfShot');

    if (!this.sourceField || !otherVariable.sourceField) {
        return null;
    }

    const shots = await GolfShot.find({
        userId: this.userId,
        [this.sourceField]: { $exists: true, $ne: null },
        [otherVariable.sourceField]: { $exists: true, $ne: null }
    }).select(`${this.sourceField} ${otherVariable.sourceField}`);

    if (shots.length < 3) {
        return null; // Need at least 3 data points
    }

    const x = shots.map(shot => shot[this.sourceField]);
    const y = shots.map(shot => shot[otherVariable.sourceField]);

    // Calculate Pearson correlation coefficient
    const n = x.length;
    const meanX = x.reduce((sum, v) => sum + v, 0) / n;
    const meanY = y.reduce((sum, v) => sum + v, 0) / n;

    let numerator = 0;
    let denomX = 0;
    let denomY = 0;

    for (let i = 0; i < n; i++) {
        const diffX = x[i] - meanX;
        const diffY = y[i] - meanY;
        numerator += diffX * diffY;
        denomX += diffX * diffX;
        denomY += diffY * diffY;
    }

    const coefficient = numerator / Math.sqrt(denomX * denomY);

    // Determine strength
    const absCoef = Math.abs(coefficient);
    let strength;
    if (absCoef < 0.2) strength = 'very_weak';
    else if (absCoef < 0.4) strength = 'weak';
    else if (absCoef < 0.6) strength = 'moderate';
    else if (absCoef < 0.8) strength = 'strong';
    else strength = 'very_strong';

    // Update correlation in this variable
    const existingIndex = this.correlations.findIndex(
        c => c.variable.toString() === otherVariable._id.toString()
    );

    const correlationData = {
        variable: otherVariable._id,
        coefficient,
        strength,
        lastCalculated: new Date()
    };

    if (existingIndex >= 0) {
        this.correlations[existingIndex] = correlationData;
    } else {
        this.correlations.push(correlationData);
    }

    await this.save();

    return { coefficient, strength };
};

// Instance method to increment usage
variableSchema.methods.recordUsage = function () {
    this.usageStats.analysisCount += 1;
    this.usageStats.lastUsed = new Date();
    // Update popularity based on recency and frequency
    const daysSinceCreation = (Date.now() - this.createdAt) / (1000 * 60 * 60 * 24);
    this.usageStats.popularity = Math.min(100, (this.usageStats.analysisCount / Math.max(1, daysSinceCreation)) * 100);
    return this.save();
};

// Static method to get standard variables
variableSchema.statics.getStandardVariables = async function () {
    return this.find({ isStandard: true, isActive: true })
        .sort({ 'visualization.displayOrder': 1, name: 1 })
        .lean();
};

// Static method to get user's custom variables
variableSchema.statics.getUserVariables = async function (userId) {
    return this.find({ userId, isStandard: false, isActive: true })
        .sort({ 'usageStats.popularity': -1, name: 1 })
        .lean();
};

// Static method to get variables by category
variableSchema.statics.getByCategory = async function (userId, category) {
    return this.find({ userId, category, isActive: true })
        .sort({ 'usageStats.popularity': -1 })
        .lean();
};

// Static method to get most popular variables
variableSchema.statics.getPopular = async function (userId, limit = 10) {
    return this.find({ userId, isActive: true })
        .sort({ 'usageStats.popularity': -1 })
        .limit(limit)
        .lean();
};

// Static method to search variables
variableSchema.statics.search = async function (userId, query) {
    return this.find({
        userId,
        isActive: true,
        $or: [
            { name: { $regex: query, $options: 'i' } },
            { displayName: { $regex: query, $options: 'i' } },
            { description: { $regex: query, $options: 'i' } },
            { tags: { $in: [new RegExp(query, 'i')] } }
        ]
    })
        .sort({ 'usageStats.popularity': -1 })
        .lean();
};

export default model('Variable', variableSchema);
