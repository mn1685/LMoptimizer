import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const analysisSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        // Analysis Metadata
        name: {
            type: String,
            required: true,
            trim: true,
            maxLength: 200
        },
        description: {
            type: String,
            trim: true,
            maxLength: 1000
        },
        analysisType: {
            type: String,
            enum: [
                'variable_isolation',
                'trend_analysis',
                'comparison',
                'session_summary',
                'club_performance',
                'swing_changes',
                'consistency_analysis',
                'distance_gapping',
                'custom'
            ],
            required: true
        },
        // Analysis Scope
        scope: {
            // Date range
            dateRange: {
                start: { type: Date },
                end: { type: Date }
            },
            // Specific sessions
            sessions: [{
                type: Schema.Types.ObjectId,
                ref: 'Session'
            }],
            // Specific clubs
            clubs: [{
                type: Schema.Types.ObjectId,
                ref: 'Club'
            }],
            // Shot filters
            shotFilters: {
                shotQuality: [{
                    type: String,
                    enum: ['excellent', 'good', 'average', 'poor', 'mishit']
                }],
                shotType: [{
                    type: String,
                    enum: ['full', 'partial', 'chip', 'pitch', 'punch', 'flop', 'other']
                }],
                tags: [{ type: String }]
            },
            totalShots: { type: Number }
        },
        // Variables Being Analyzed
        variables: [{
            type: Schema.Types.ObjectId,
            ref: 'Variable'
        }],
        isolatedVariable: {
            type: Schema.Types.ObjectId,
            ref: 'Variable'
        },
        dependentVariable: {
            name: { type: String }, // e.g., "carryDistance", "accuracy"
            field: { type: String } // field name in GolfShot model
        },
        // Analysis Results
        results: {
            // Statistical Summary
            summary: {
                sampleSize: { type: Number },
                mean: { type: Number },
                median: { type: Number },
                mode: { type: Number },
                stdDev: { type: Number },
                min: { type: Number },
                max: { type: Number },
                range: { type: Number }
            },
            // Correlation and Regression
            correlation: {
                coefficient: { type: Number }, // -1 to 1
                pValue: { type: Number },
                isSignificant: { type: Boolean },
                strength: {
                    type: String,
                    enum: ['very_weak', 'weak', 'moderate', 'strong', 'very_strong']
                }
            },
            regression: {
                slope: { type: Number },
                intercept: { type: Number },
                rSquared: { type: Number },
                equation: { type: String }
            },
            // Trend Analysis
            trend: {
                direction: {
                    type: String,
                    enum: ['improving', 'declining', 'stable', 'inconsistent']
                },
                changeRate: { type: Number }, // rate of change over time
                confidence: { type: Number } // 0-100
            },
            // Comparison Results (for before/after or A/B tests)
            comparison: {
                groupA: {
                    name: { type: String },
                    mean: { type: Number },
                    stdDev: { type: Number },
                    sampleSize: { type: Number }
                },
                groupB: {
                    name: { type: String },
                    mean: { type: Number },
                    stdDev: { type: Number },
                    sampleSize: { type: Number }
                },
                difference: { type: Number },
                percentChange: { type: Number },
                isSignificant: { type: Boolean },
                pValue: { type: Number }
            },
            // Distribution Analysis
            distribution: {
                histogram: [{
                    bin: { type: String },
                    count: { type: Number },
                    percentage: { type: Number }
                }],
                quartiles: {
                    q1: { type: Number },
                    q2: { type: Number },
                    q3: { type: Number },
                    iqr: { type: Number }
                },
                outliers: [{
                    value: { type: Number },
                    shotId: { type: Schema.Types.ObjectId, ref: 'GolfShot' }
                }]
            },
            // Custom Metrics
            customMetrics: {
                type: Schema.Types.Mixed
            }
        },
        // AI-Generated Insights
        insights: [{
            type: {
                type: String,
                enum: ['strength', 'weakness', 'opportunity', 'recommendation', 'observation']
            },
            title: { type: String, trim: true },
            description: { type: String, trim: true },
            priority: {
                type: String,
                enum: ['high', 'medium', 'low'],
                default: 'medium'
            },
            confidence: { type: Number, min: 0, max: 100 },
            generatedBy: {
                type: String,
                enum: ['ai', 'manual', 'system']
            }
        }],
        // Recommendations
        recommendations: [{
            category: {
                type: String,
                enum: ['technique', 'equipment', 'practice', 'strategy', 'other']
            },
            title: { type: String, trim: true },
            description: { type: String, trim: true },
            priority: {
                type: String,
                enum: ['high', 'medium', 'low']
            },
            actionable: { type: Boolean, default: true }
        }],
        // Visualization Data
        visualizations: [{
            type: {
                type: String,
                enum: ['line_chart', 'scatter_plot', 'bar_chart', 'histogram', 'box_plot', 'heatmap']
            },
            title: { type: String },
            data: { type: Schema.Types.Mixed },
            config: { type: Schema.Types.Mixed }
        }],
        // Analysis Configuration
        configuration: {
            aiModel: { type: String }, // which AI model was used
            parameters: { type: Schema.Types.Mixed },
            methodology: { type: String, trim: true }
        },
        // Status and Sharing
        status: {
            type: String,
            enum: ['draft', 'processing', 'completed', 'failed'],
            default: 'draft'
        },
        isPublic: {
            type: Boolean,
            default: false
        },
        sharedWith: [{
            type: Schema.Types.ObjectId,
            ref: 'User'
        }],
        // Notes and Annotations
        notes: {
            type: String,
            trim: true,
            maxLength: 2000
        },
        userAnnotations: [{
            timestamp: { type: Date, default: Date.now },
            note: { type: String, trim: true }
        }],
        tags: [{
            type: String,
            trim: true
        }],
        // Processing Info
        processingTime: {
            type: Number // milliseconds
        },
        completedAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

// Indexes
analysisSchema.index({ userId: 1, createdAt: -1 });
analysisSchema.index({ analysisType: 1 });
analysisSchema.index({ status: 1 });
analysisSchema.index({ 'scope.sessions': 1 });
analysisSchema.index({ 'scope.clubs': 1 });
analysisSchema.index({ tags: 1 });

// Virtual for analysis age
analysisSchema.virtual('age').get(function () {
    return Date.now() - this.createdAt;
});

// Virtual for is recent
analysisSchema.virtual('isRecent').get(function () {
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    return this.createdAt > thirtyDaysAgo;
});

// Instance method to add insight
analysisSchema.methods.addInsight = function (insight) {
    this.insights.push({
        ...insight,
        generatedBy: insight.generatedBy || 'manual'
    });
    return this.save();
};

// Instance method to add recommendation
analysisSchema.methods.addRecommendation = function (recommendation) {
    this.recommendations.push(recommendation);
    return this.save();
};

// Instance method to mark as completed
analysisSchema.methods.complete = function () {
    this.status = 'completed';
    this.completedAt = new Date();
    return this.save();
};

// Static method to get user's recent analyses
analysisSchema.statics.getRecentAnalyses = async function (userId, limit = 10) {
    return this.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate('scope.sessions')
        .populate('scope.clubs')
        .populate('variables')
        .lean();
};

// Static method to get analyses by type
analysisSchema.statics.getByType = async function (userId, analysisType) {
    return this.find({ userId, analysisType, status: 'completed' })
        .sort({ createdAt: -1 })
        .populate('scope.sessions')
        .populate('scope.clubs')
        .lean();
};

// Static method to get featured insights across all analyses
analysisSchema.statics.getFeaturedInsights = async function (userId, limit = 5) {
    const analyses = await this.find({
        userId,
        status: 'completed',
        'insights.0': { $exists: true }
    })
        .sort({ createdAt: -1 })
        .select('insights name analysisType createdAt')
        .lean();

    const allInsights = [];
    analyses.forEach(analysis => {
        analysis.insights.forEach(insight => {
            allInsights.push({
                ...insight,
                analysisName: analysis.name,
                analysisType: analysis.analysisType,
                analysisDate: analysis.createdAt
            });
        });
    });

    // Sort by priority and confidence
    allInsights.sort((a, b) => {
        const priorityWeight = { high: 3, medium: 2, low: 1 };
        const scoreA = (priorityWeight[a.priority] || 0) * (a.confidence || 50);
        const scoreB = (priorityWeight[b.priority] || 0) * (b.confidence || 50);
        return scoreB - scoreA;
    });

    return allInsights.slice(0, limit);
};

// Pre-save middleware
analysisSchema.pre('save', function (next) {
    // Calculate processing time if completed
    if (this.status === 'completed' && !this.processingTime) {
        this.processingTime = Date.now() - this.createdAt.getTime();
    }
    next();
});

export default model('Analysis', analysisSchema);
