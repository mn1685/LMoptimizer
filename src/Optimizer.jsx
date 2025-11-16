import { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Heading,
    Button,
    Select,
    VStack,
    HStack,
    Text,
    useToast,
    Spinner,
    Alert,
    AlertIcon,
    AlertTitle,
    AlertDescription,
    Stat,
    StatLabel,
    StatNumber,
    StatHelpText,
    StatArrow,
    SimpleGrid,
    Card,
    CardHeader,
    CardBody,
    Badge,
    List,
    ListItem,
    ListIcon
} from '@chakra-ui/react';
import { CheckCircleIcon, WarningIcon } from '@chakra-ui/icons';
import { API_URL } from './App';

const Optimizer = () => {
    const [selectedClub, setSelectedClub] = useState('Driver');
    const [optimization, setOptimization] = useState(null);
    const [loading, setLoading] = useState(false);
    const toast = useToast();

    const clubs = ['Driver', '3W', '5W', '7W', '2H', '3H', '4H', '5H', '3I', '4I', '5I', '6I', '7I', '8I', '9I', 'PW', 'GW', 'SW', 'LW'];

    const analyzeShots = async () => {
        if (!selectedClub) {
            toast({
                title: 'Error',
                description: 'Please select a club',
                status: 'error',
                duration: 3000
            });
            return;
        }

        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/shots/optimize?club=${selectedClub}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setOptimization(data);
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to analyze shots');
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: error.message,
                status: 'error',
                duration: 5000
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxW="container.xl" py={8}>
            <VStack spacing={8} align="stretch">
                <Box>
                    <Heading size="lg" mb={2}>Shot Optimizer</Heading>
                    <Text color="gray.600">
                        Analyze your launch monitor data to identify optimization opportunities
                    </Text>
                </Box>

                <Box bg="white" p={6} borderRadius="lg" boxShadow="sm">
                    <VStack spacing={4} align="stretch">
                        <HStack>
                            <Select
                                value={selectedClub}
                                onChange={(e) => setSelectedClub(e.target.value)}
                                maxW="300px"
                            >
                                {clubs.map(club => (
                                    <option key={club} value={club}>{club}</option>
                                ))}
                            </Select>
                            <Button
                                colorScheme="blue"
                                onClick={analyzeShots}
                                isLoading={loading}
                            >
                                Analyze
                            </Button>
                        </HStack>

                        {loading && (
                            <Box textAlign="center" py={8}>
                                <Spinner size="xl" />
                                <Text mt={4}>Analyzing your shots...</Text>
                            </Box>
                        )}

                        {optimization && !loading && (
                            <VStack spacing={6} align="stretch">
                                <Alert
                                    status={optimization.potentialDistanceGain > 5 ? 'warning' : 'success'}
                                    variant="left-accent"
                                    borderRadius="md"
                                >
                                    <AlertIcon />
                                    <Box>
                                        <AlertTitle>Analysis Complete</AlertTitle>
                                        <AlertDescription>
                                            {optimization.analysis.message}
                                        </AlertDescription>
                                    </Box>
                                </Alert>

                                <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
                                    <Stat bg="blue.50" p={4} borderRadius="md">
                                        <StatLabel>Total Shots Analyzed</StatLabel>
                                        <StatNumber>{optimization.totalShots}</StatNumber>
                                        <StatHelpText>Last 100 shots</StatHelpText>
                                    </Stat>

                                    <Stat bg="green.50" p={4} borderRadius="md">
                                        <StatLabel>Current Avg Distance</StatLabel>
                                        <StatNumber>
                                            {optimization.currentPerformance.carryDistance?.toFixed(1)} yds
                                        </StatNumber>
                                        <StatHelpText>Your average</StatHelpText>
                                    </Stat>

                                    <Stat bg="purple.50" p={4} borderRadius="md">
                                        <StatLabel>Potential Gain</StatLabel>
                                        <StatNumber>
                                            {optimization.potentialDistanceGain > 0 ? '+' : ''}
                                            {optimization.potentialDistanceGain} yds
                                        </StatNumber>
                                        <StatHelpText>
                                            {optimization.potentialDistanceGain > 0 ? (
                                                <StatArrow type="increase" />
                                            ) : null}
                                            Based on your best shots
                                        </StatHelpText>
                                    </Stat>
                                </SimpleGrid>

                                <Box>
                                    <Heading size="md" mb={4}>Performance Comparison</Heading>
                                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                                        <Card>
                                            <CardHeader pb={2}>
                                                <Text fontWeight="bold">Current Performance</Text>
                                            </CardHeader>
                                            <CardBody>
                                                <VStack align="start" spacing={2}>
                                                    <HStack justify="space-between" w="full">
                                                        <Text fontSize="sm">Club Speed:</Text>
                                                        <Text fontSize="sm" fontWeight="bold">
                                                            {optimization.currentPerformance.clubSpeed?.toFixed(1)} mph
                                                        </Text>
                                                    </HStack>
                                                    <HStack justify="space-between" w="full">
                                                        <Text fontSize="sm">Launch Angle:</Text>
                                                        <Text fontSize="sm" fontWeight="bold">
                                                            {optimization.currentPerformance.launchAngle?.toFixed(1)}°
                                                        </Text>
                                                    </HStack>
                                                    <HStack justify="space-between" w="full">
                                                        <Text fontSize="sm">Spin Rate:</Text>
                                                        <Text fontSize="sm" fontWeight="bold">
                                                            {optimization.currentPerformance.spinRate?.toFixed(0)} rpm
                                                        </Text>
                                                    </HStack>
                                                    <HStack justify="space-between" w="full">
                                                        <Text fontSize="sm">Smash Factor:</Text>
                                                        <Text fontSize="sm" fontWeight="bold">
                                                            {optimization.currentPerformance.smashFactor?.toFixed(2)}
                                                        </Text>
                                                    </HStack>
                                                </VStack>
                                            </CardBody>
                                        </Card>

                                        <Card bg="green.50">
                                            <CardHeader pb={2}>
                                                <Text fontWeight="bold">Optimal Performance</Text>
                                            </CardHeader>
                                            <CardBody>
                                                <VStack align="start" spacing={2}>
                                                    <HStack justify="space-between" w="full">
                                                        <Text fontSize="sm">Club Speed:</Text>
                                                        <Text fontSize="sm" fontWeight="bold">
                                                            {optimization.optimalPerformance.clubSpeed?.toFixed(1)} mph
                                                        </Text>
                                                    </HStack>
                                                    <HStack justify="space-between" w="full">
                                                        <Text fontSize="sm">Launch Angle:</Text>
                                                        <Text fontSize="sm" fontWeight="bold">
                                                            {optimization.optimalPerformance.launchAngle?.toFixed(1)}°
                                                        </Text>
                                                    </HStack>
                                                    <HStack justify="space-between" w="full">
                                                        <Text fontSize="sm">Spin Rate:</Text>
                                                        <Text fontSize="sm" fontWeight="bold">
                                                            {optimization.optimalPerformance.spinRate?.toFixed(0)} rpm
                                                        </Text>
                                                    </HStack>
                                                    <HStack justify="space-between" w="full">
                                                        <Text fontSize="sm">Smash Factor:</Text>
                                                        <Text fontSize="sm" fontWeight="bold">
                                                            {optimization.optimalPerformance.smashFactor?.toFixed(2)}
                                                        </Text>
                                                    </HStack>
                                                </VStack>
                                            </CardBody>
                                        </Card>
                                    </SimpleGrid>
                                </Box>

                                {optimization.recommendations.length > 0 && (
                                    <Box>
                                        <Heading size="md" mb={4}>Optimization Recommendations</Heading>
                                        <VStack spacing={4} align="stretch">
                                            {optimization.recommendations.map((rec, index) => (
                                                <Card key={index} borderLeft="4px" borderColor={
                                                    rec.impact === 'high' ? 'red.500' :
                                                    rec.impact === 'medium' ? 'orange.500' : 'blue.500'
                                                }>
                                                    <CardBody>
                                                        <HStack justify="space-between" mb={2}>
                                                            <Text fontWeight="bold">{rec.metric}</Text>
                                                            <Badge colorScheme={
                                                                rec.impact === 'high' ? 'red' :
                                                                rec.impact === 'medium' ? 'orange' : 'blue'
                                                            }>
                                                                {rec.impact} impact
                                                            </Badge>
                                                        </HStack>
                                                        <HStack spacing={8} mb={3}>
                                                            <Box>
                                                                <Text fontSize="xs" color="gray.600">Current</Text>
                                                                <Text fontWeight="bold">{rec.current}</Text>
                                                            </Box>
                                                            <Text fontSize="xl">→</Text>
                                                            <Box>
                                                                <Text fontSize="xs" color="gray.600">Optimal</Text>
                                                                <Text fontWeight="bold" color="green.600">
                                                                    {rec.optimal}
                                                                </Text>
                                                            </Box>
                                                        </HStack>
                                                        <Alert status="info" variant="left-accent">
                                                            <AlertIcon />
                                                            <Text fontSize="sm">{rec.advice}</Text>
                                                        </Alert>
                                                    </CardBody>
                                                </Card>
                                            ))}
                                        </VStack>
                                    </Box>
                                )}
                            </VStack>
                        )}
                    </VStack>
                </Box>
            </VStack>
        </Container>
    );
};

export default Optimizer;
