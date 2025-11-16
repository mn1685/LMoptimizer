import ShotData from './models/ShotData.js';
import { authenticateToken } from './middleware/auth.js';

const shotAnalysisRoutes = (app) => {
    // Upload shot data
    app.post('/api/shots', authenticateToken, async (req, res) => {
        try {
            const shotData = new ShotData({
                userId: req.user.id,
                ...req.body
            });
            await shotData.save();
            res.status(201).json(shotData);
        } catch (error) {
            console.error('Error saving shot data:', error);
            res.status(500).json({ error: 'Failed to save shot data' });
        }
    });

    // Bulk upload shots
    app.post('/api/shots/bulk', authenticateToken, async (req, res) => {
        try {
            const { shots } = req.body;
            if (!Array.isArray(shots)) {
                return res.status(400).json({ error: 'Shots must be an array' });
            }

            const shotDocs = shots.map(shot => ({
                userId: req.user.id,
                ...shot
            }));

            const savedShots = await ShotData.insertMany(shotDocs);
            res.status(201).json({ count: savedShots.length, shots: savedShots });
        } catch (error) {
            console.error('Error bulk saving shots:', error);
            res.status(500).json({ error: 'Failed to save shots' });
        }
    });

    // Get all shots for user
    app.get('/api/shots', authenticateToken, async (req, res) => {
        try {
            const { club, startDate, endDate, limit = 100 } = req.query;

            const query = { userId: req.user.id };

            if (club) {
                query.club = club;
            }

            if (startDate || endDate) {
                query.createdAt = {};
                if (startDate) query.createdAt.$gte = new Date(startDate);
                if (endDate) query.createdAt.$lte = new Date(endDate);
            }

            const shots = await ShotData.find(query)
                .sort({ createdAt: -1 })
                .limit(parseInt(limit));

            res.json(shots);
        } catch (error) {
            console.error('Error fetching shots:', error);
            res.status(500).json({ error: 'Failed to fetch shots' });
        }
    });

    // Get shot statistics
    app.get('/api/shots/stats', authenticateToken, async (req, res) => {
        try {
            const { club } = req.query;
            const match = { userId: req.user.id };

            if (club) {
                match.club = club;
            }

            const stats = await ShotData.aggregate([
                { $match: match },
                {
                    $group: {
                        _id: '$club',
                        avgClubSpeed: { $avg: '$clubSpeed' },
                        avgBallSpeed: { $avg: '$ballSpeed' },
                        avgSmashFactor: { $avg: '$smashFactor' },
                        avgLaunchAngle: { $avg: '$launchAngle' },
                        avgSpinRate: { $avg: '$spinRate' },
                        avgCarryDistance: { $avg: '$carryDistance' },
                        maxCarryDistance: { $max: '$carryDistance' },
                        avgOffline: { $avg: '$offline' },
                        stdDevOffline: { $stdDevPop: '$offline' },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ]);

            res.json(stats);
        } catch (error) {
            console.error('Error calculating stats:', error);
            res.status(500).json({ error: 'Failed to calculate statistics' });
        }
    });

    // Analyze correlations and provide optimization insights
    app.get('/api/shots/optimize', authenticateToken, async (req, res) => {
        try {
            const { club } = req.query;

            if (!club) {
                return res.status(400).json({ error: 'Club parameter is required' });
            }

            const shots = await ShotData.find({
                userId: req.user.id,
                club,
                carryDistance: { $exists: true },
                clubSpeed: { $exists: true },
                launchAngle: { $exists: true },
                spinRate: { $exists: true }
            }).sort({ createdAt: -1 }).limit(100);

            if (shots.length < 10) {
                return res.status(400).json({
                    error: 'Not enough data for optimization. Need at least 10 shots.'
                });
            }

            // Find best performing shots (top 20%)
            const sortedByDistance = [...shots].sort((a, b) => b.carryDistance - a.carryDistance);
            const top20Percent = sortedByDistance.slice(0, Math.ceil(shots.length * 0.2));

            // Calculate averages for top performers
            const topAvg = {
                clubSpeed: average(top20Percent.map(s => s.clubSpeed)),
                launchAngle: average(top20Percent.map(s => s.launchAngle)),
                spinRate: average(top20Percent.map(s => s.spinRate)),
                attackAngle: average(top20Percent.map(s => s.attackAngle).filter(v => v != null)),
                smashFactor: average(top20Percent.map(s => s.smashFactor)),
                carryDistance: average(top20Percent.map(s => s.carryDistance))
            };

            // Calculate current averages
            const currentAvg = {
                clubSpeed: average(shots.map(s => s.clubSpeed)),
                launchAngle: average(shots.map(s => s.launchAngle)),
                spinRate: average(shots.map(s => s.spinRate)),
                attackAngle: average(shots.map(s => s.attackAngle).filter(v => v != null)),
                smashFactor: average(shots.map(s => s.smashFactor)),
                carryDistance: average(shots.map(s => s.carryDistance))
            };

            // Generate recommendations
            const recommendations = [];

            // Launch angle optimization
            if (Math.abs(currentAvg.launchAngle - topAvg.launchAngle) > 1) {
                recommendations.push({
                    metric: 'Launch Angle',
                    current: Math.round(currentAvg.launchAngle * 10) / 10,
                    optimal: Math.round(topAvg.launchAngle * 10) / 10,
                    impact: 'high',
                    advice: currentAvg.launchAngle < topAvg.launchAngle
                        ? 'Increase launch angle by adjusting tee height or ball position forward'
                        : 'Decrease launch angle by moving ball position back or adjusting tee height'
                });
            }

            // Spin rate optimization
            if (Math.abs(currentAvg.spinRate - topAvg.spinRate) > 200) {
                recommendations.push({
                    metric: 'Spin Rate',
                    current: Math.round(currentAvg.spinRate),
                    optimal: Math.round(topAvg.spinRate),
                    impact: 'high',
                    advice: currentAvg.spinRate > topAvg.spinRate
                        ? 'Reduce spin by hitting more up on the ball (positive attack angle)'
                        : 'Increase spin with a steeper attack angle or check equipment'
                });
            }

            // Smash factor optimization
            if (currentAvg.smashFactor < topAvg.smashFactor - 0.02) {
                recommendations.push({
                    metric: 'Smash Factor',
                    current: Math.round(currentAvg.smashFactor * 100) / 100,
                    optimal: Math.round(topAvg.smashFactor * 100) / 100,
                    impact: 'medium',
                    advice: 'Focus on center face contact. Consider impact spray or impact tape to check contact quality.'
                });
            }

            // Calculate potential distance gain
            const potentialGain = topAvg.carryDistance - currentAvg.carryDistance;

            res.json({
                club,
                totalShots: shots.length,
                currentPerformance: currentAvg,
                optimalPerformance: topAvg,
                potentialDistanceGain: Math.round(potentialGain),
                recommendations,
                analysis: {
                    message: recommendations.length > 0
                        ? `You have ${Math.round(potentialGain)} yards of potential distance gain with ${club}`
                        : 'Your performance is already optimized based on current data!'
                }
            });
        } catch (error) {
            console.error('Error optimizing shots:', error);
            res.status(500).json({ error: 'Failed to optimize shots' });
        }
    });

    // Delete a shot
    app.delete('/api/shots/:id', authenticateToken, async (req, res) => {
        try {
            const shot = await ShotData.findOneAndDelete({
                _id: req.params.id,
                userId: req.user.id
            });

            if (!shot) {
                return res.status(404).json({ error: 'Shot not found' });
            }

            res.json({ message: 'Shot deleted successfully' });
        } catch (error) {
            console.error('Error deleting shot:', error);
            res.status(500).json({ error: 'Failed to delete shot' });
        }
    });
};

// Helper function to calculate average
function average(numbers) {
    const validNumbers = numbers.filter(n => n != null && !isNaN(n));
    if (validNumbers.length === 0) return null;
    return validNumbers.reduce((a, b) => a + b, 0) / validNumbers.length;
}

export default shotAnalysisRoutes;
