// Standard variables for golf launch monitor analysis
// These are pre-configured variables that all users can access

export const standardVariables = [
    // Ball Flight Variables
    {
        name: 'ballSpeed',
        displayName: 'Ball Speed',
        description: 'The speed of the golf ball immediately after impact',
        category: 'ball_flight',
        variableType: 'continuous',
        dataType: 'number',
        sourceField: 'ballSpeed',
        sourceModel: 'GolfShot',
        isStandard: true,
        constraints: {
            min: 0,
            max: 250,
            unit: 'mph',
            precision: 1
        },
        isolationSettings: {
            canBeIsolated: true,
            tolerance: 2,
            toleranceType: 'absolute'
        },
        performanceImpact: {
            rating: 'critical',
            notes: 'Ball speed is the primary determinant of distance'
        },
        visualization: {
            defaultChartType: 'line',
            color: '#FF6B6B',
            displayOrder: 1
        },
        documentation: {
            definition: 'The velocity of the golf ball as it leaves the clubface, measured in miles per hour',
            howToMeasure: 'Measured by launch monitor radar or camera systems at impact',
            howToImprove: 'Increase club speed, improve contact quality, optimize smash factor',
            commonMistakes: 'Swinging too hard without proper technique, poor contact location'
        },
        tags: ['distance', 'power', 'impact']
    },
    {
        name: 'launchAngle',
        displayName: 'Launch Angle',
        description: 'The vertical angle at which the ball leaves the clubface',
        category: 'ball_flight',
        variableType: 'continuous',
        dataType: 'number',
        sourceField: 'launchAngle',
        sourceModel: 'GolfShot',
        isStandard: true,
        constraints: {
            min: -10,
            max: 50,
            unit: 'degrees',
            precision: 1
        },
        isolationSettings: {
            canBeIsolated: true,
            tolerance: 1.5,
            toleranceType: 'absolute'
        },
        performanceImpact: {
            rating: 'critical',
            notes: 'Launch angle affects both carry distance and trajectory'
        },
        visualization: {
            defaultChartType: 'scatter',
            color: '#4ECDC4',
            displayOrder: 2
        },
        documentation: {
            definition: 'The initial vertical trajectory of the ball relative to the ground, measured in degrees',
            howToMeasure: 'Calculated by launch monitor using ball flight tracking',
            howToImprove: 'Adjust attack angle, change club loft, alter tee height (driver)',
            commonMistakes: 'Too steep or shallow attack angle, incorrect ball position'
        },
        tags: ['trajectory', 'flight', 'launch']
    },
    {
        name: 'spinRate',
        displayName: 'Spin Rate',
        description: 'The total spin rate of the ball in revolutions per minute',
        category: 'ball_flight',
        variableType: 'continuous',
        dataType: 'number',
        sourceField: 'spinRate',
        sourceModel: 'GolfShot',
        isStandard: true,
        constraints: {
            min: 0,
            max: 12000,
            unit: 'rpm',
            precision: 0
        },
        isolationSettings: {
            canBeIsolated: true,
            tolerance: 5,
            toleranceType: 'percentage'
        },
        performanceImpact: {
            rating: 'high',
            notes: 'Spin rate affects ball flight, distance, and stopping power'
        },
        visualization: {
            defaultChartType: 'line',
            color: '#95E1D3',
            displayOrder: 3
        },
        documentation: {
            definition: 'The rate at which the ball rotates during flight, measured in revolutions per minute',
            howToMeasure: 'Measured by launch monitor using high-speed cameras or radar',
            howToImprove: 'Optimize attack angle, control strike location, adjust club specifications',
            commonMistakes: 'Too much spin causes distance loss, too little causes control issues'
        },
        tags: ['spin', 'control', 'flight']
    },
    {
        name: 'carryDistance',
        displayName: 'Carry Distance',
        description: 'The distance the ball travels through the air before landing',
        category: 'ball_flight',
        variableType: 'continuous',
        dataType: 'number',
        sourceField: 'carryDistance',
        sourceModel: 'GolfShot',
        isStandard: true,
        constraints: {
            min: 0,
            max: 400,
            unit: 'yards',
            precision: 1
        },
        isolationSettings: {
            canBeIsolated: false // Usually the dependent variable
        },
        performanceImpact: {
            rating: 'critical',
            notes: 'Primary performance metric for most shots'
        },
        visualization: {
            defaultChartType: 'bar',
            color: '#F38181',
            displayOrder: 4
        },
        documentation: {
            definition: 'The aerial distance from impact to where the ball first lands, measured in yards',
            howToMeasure: 'Calculated by launch monitor trajectory modeling',
            howToImprove: 'Increase ball speed, optimize launch angle and spin rate',
            commonMistakes: 'Focusing only on total distance, ignoring consistency'
        },
        tags: ['distance', 'performance', 'result']
    },

    // Club Data Variables
    {
        name: 'clubSpeed',
        displayName: 'Club Speed',
        description: 'The speed of the clubhead at impact',
        category: 'club_data',
        variableType: 'continuous',
        dataType: 'number',
        sourceField: 'clubSpeed',
        sourceModel: 'GolfShot',
        isStandard: true,
        constraints: {
            min: 0,
            max: 150,
            unit: 'mph',
            precision: 1
        },
        isolationSettings: {
            canBeIsolated: true,
            tolerance: 2,
            toleranceType: 'absolute'
        },
        performanceImpact: {
            rating: 'critical',
            notes: 'Club speed is the foundation for ball speed and distance'
        },
        visualization: {
            defaultChartType: 'line',
            color: '#AA96DA',
            displayOrder: 5
        },
        documentation: {
            definition: 'The velocity of the clubhead as it strikes the ball, measured in miles per hour',
            howToMeasure: 'Measured by launch monitor tracking the clubhead',
            howToImprove: 'Improve swing mechanics, increase flexibility and strength, optimize equipment',
            commonMistakes: 'Sacrificing control for speed, inconsistent tempo'
        },
        tags: ['power', 'swing', 'speed']
    },
    {
        name: 'clubPath',
        displayName: 'Club Path',
        description: 'The horizontal direction of the clubhead at impact',
        category: 'club_data',
        variableType: 'continuous',
        dataType: 'number',
        sourceField: 'clubPath',
        sourceModel: 'GolfShot',
        isStandard: true,
        constraints: {
            min: -15,
            max: 15,
            unit: 'degrees',
            precision: 1
        },
        isolationSettings: {
            canBeIsolated: true,
            tolerance: 1,
            toleranceType: 'absolute'
        },
        performanceImpact: {
            rating: 'high',
            notes: 'Club path affects shot direction and curve'
        },
        visualization: {
            defaultChartType: 'scatter',
            color: '#FCBAD3',
            displayOrder: 6
        },
        documentation: {
            definition: 'The direction the clubhead is moving at impact relative to the target line (negative = in-to-out, positive = out-to-in)',
            howToMeasure: 'Measured by launch monitor tracking clubhead trajectory',
            howToImprove: 'Adjust swing plane, fix over-the-top move, practice swing path drills',
            commonMistakes: 'Extreme in-to-out or out-to-in paths causing hooks or slices'
        },
        tags: ['direction', 'swing', 'accuracy']
    },
    {
        name: 'faceAngle',
        displayName: 'Face Angle',
        description: 'The orientation of the clubface at impact relative to the target',
        category: 'club_data',
        variableType: 'continuous',
        dataType: 'number',
        sourceField: 'faceAngle',
        sourceModel: 'GolfShot',
        isStandard: true,
        constraints: {
            min: -15,
            max: 15,
            unit: 'degrees',
            precision: 1
        },
        isolationSettings: {
            canBeIsolated: true,
            tolerance: 1,
            toleranceType: 'absolute'
        },
        performanceImpact: {
            rating: 'critical',
            notes: 'Face angle is the primary determinant of ball starting direction'
        },
        visualization: {
            defaultChartType: 'scatter',
            color: '#FFFFD2',
            displayOrder: 7
        },
        documentation: {
            definition: 'The direction the clubface points at impact relative to the target line (negative = closed/left, positive = open/right)',
            howToMeasure: 'Measured by launch monitor using high-speed cameras',
            howToImprove: 'Improve grip, work on wrist positions, practice face control drills',
            commonMistakes: 'Open or closed face causing pushes, pulls, slices, or hooks'
        },
        tags: ['accuracy', 'impact', 'direction']
    },
    {
        name: 'attackAngle',
        displayName: 'Attack Angle',
        description: 'The vertical direction of the clubhead at impact',
        category: 'club_data',
        variableType: 'continuous',
        dataType: 'number',
        sourceField: 'attackAngle',
        sourceModel: 'GolfShot',
        isStandard: true,
        constraints: {
            min: -10,
            max: 10,
            unit: 'degrees',
            precision: 1
        },
        isolationSettings: {
            canBeIsolated: true,
            tolerance: 1,
            toleranceType: 'absolute'
        },
        performanceImpact: {
            rating: 'high',
            notes: 'Attack angle affects launch angle, spin, and contact quality'
        },
        visualization: {
            defaultChartType: 'line',
            color: '#A8D8EA',
            displayOrder: 8
        },
        documentation: {
            definition: 'The upward or downward movement of the clubhead at impact (negative = descending, positive = ascending)',
            howToMeasure: 'Measured by launch monitor tracking clubhead vertical motion',
            howToImprove: 'Adjust ball position, change swing bottom location, modify setup',
            commonMistakes: 'Hitting up with irons, hitting down with driver'
        },
        tags: ['technique', 'impact', 'trajectory']
    },

    // Impact Variables
    {
        name: 'smashFactor',
        displayName: 'Smash Factor',
        description: 'The ratio of ball speed to club speed, indicating impact efficiency',
        category: 'impact',
        variableType: 'continuous',
        dataType: 'number',
        sourceField: 'smashFactor',
        sourceModel: 'GolfShot',
        isStandard: true,
        isCalculated: true,
        calculationFormula: 'ballSpeed / clubSpeed',
        constraints: {
            min: 1.0,
            max: 1.6,
            precision: 2
        },
        isolationSettings: {
            canBeIsolated: true,
            tolerance: 2,
            toleranceType: 'percentage'
        },
        performanceImpact: {
            rating: 'critical',
            notes: 'Smash factor indicates quality of contact and energy transfer'
        },
        visualization: {
            defaultChartType: 'line',
            color: '#FFCCCC',
            displayOrder: 9
        },
        documentation: {
            definition: 'The efficiency of energy transfer from club to ball, calculated as ball speed divided by club speed',
            howToMeasure: 'Automatically calculated by dividing ball speed by club speed',
            howToImprove: 'Improve center contact, optimize angle of attack, ensure proper equipment fit',
            commonMistakes: 'Focusing on swing speed while ignoring contact quality'
        },
        tags: ['efficiency', 'impact', 'contact']
    },
    {
        name: 'dynamicLoft',
        displayName: 'Dynamic Loft',
        description: 'The actual loft of the club at impact',
        category: 'impact',
        variableType: 'continuous',
        dataType: 'number',
        sourceField: 'dynamicLoft',
        sourceModel: 'GolfShot',
        isStandard: true,
        constraints: {
            min: 5,
            max: 70,
            unit: 'degrees',
            precision: 1
        },
        isolationSettings: {
            canBeIsolated: true,
            tolerance: 2,
            toleranceType: 'absolute'
        },
        performanceImpact: {
            rating: 'high',
            notes: 'Dynamic loft affects launch angle and spin rate'
        },
        visualization: {
            defaultChartType: 'scatter',
            color: '#C7CEEA',
            displayOrder: 10
        },
        documentation: {
            definition: 'The effective loft of the clubface at impact, which differs from static loft due to shaft lean and other factors',
            howToMeasure: 'Measured by launch monitor analyzing clubface orientation at impact',
            howToImprove: 'Adjust shaft lean, change hand position, modify attack angle',
            commonMistakes: 'Too much or too little shaft lean causing improper launch conditions'
        },
        tags: ['loft', 'launch', 'impact']
    },

    // Environmental Variables
    {
        name: 'temperature',
        displayName: 'Temperature',
        description: 'Ambient temperature during the shot',
        category: 'environmental',
        variableType: 'continuous',
        dataType: 'number',
        sourceField: 'temperature',
        sourceModel: 'GolfShot',
        isStandard: true,
        constraints: {
            min: -20,
            max: 130,
            unit: 'F',
            precision: 1
        },
        isolationSettings: {
            canBeIsolated: true,
            tolerance: 5,
            toleranceType: 'absolute'
        },
        performanceImpact: {
            rating: 'medium',
            notes: 'Temperature affects ball compression and air density'
        },
        visualization: {
            defaultChartType: 'scatter',
            color: '#FFB6B9',
            displayOrder: 11
        },
        documentation: {
            definition: 'The air temperature at the time of the shot, measured in Fahrenheit',
            howToMeasure: 'Measured by weather station or manually entered',
            howToImprove: 'Adjust club selection and swing based on conditions',
            commonMistakes: 'Ignoring temperature effects on distance'
        },
        tags: ['weather', 'environment', 'conditions']
    },
    {
        name: 'altitude',
        displayName: 'Altitude',
        description: 'Elevation above sea level',
        category: 'environmental',
        variableType: 'continuous',
        dataType: 'number',
        sourceField: 'altitude',
        sourceModel: 'GolfShot',
        isStandard: true,
        constraints: {
            min: -500,
            max: 15000,
            unit: 'feet',
            precision: 0
        },
        isolationSettings: {
            canBeIsolated: true,
            tolerance: 500,
            toleranceType: 'absolute'
        },
        performanceImpact: {
            rating: 'medium',
            notes: 'Higher altitude reduces air density, increasing distance'
        },
        visualization: {
            defaultChartType: 'bar',
            color: '#FEC8D8',
            displayOrder: 12
        },
        documentation: {
            definition: 'The height above sea level where the shot is taken, measured in feet',
            howToMeasure: 'GPS-based or facility elevation data',
            howToImprove: 'Adjust yardages based on elevation (roughly 2% per 1000ft)',
            commonMistakes: 'Not accounting for altitude changes when playing at different elevations'
        },
        tags: ['elevation', 'environment', 'distance']
    }
];

// Function to seed standard variables for a user
export async function seedStandardVariables(userId) {
    const Variable = (await import('../models/Variable.js')).default;

    const variablesWithUser = standardVariables.map(v => ({
        ...v,
        userId,
        isStandard: true,
        isActive: true,
        trackingEnabled: true
    }));

    try {
        // Use insertMany with ordered:false to continue even if some duplicates exist
        const result = await Variable.insertMany(variablesWithUser, { ordered: false });
        return {
            success: true,
            inserted: result.length,
            total: standardVariables.length
        };
    } catch (error) {
        // Handle duplicate key errors gracefully
        if (error.code === 11000) {
            return {
                success: true,
                message: 'Some variables already exist',
                error: error.message
            };
        }
        throw error;
    }
}

export default {
    standardVariables,
    seedStandardVariables
};
