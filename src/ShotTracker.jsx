import { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Heading,
    Button,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    Select,
    useToast,
    Spinner,
    Text,
    HStack,
    VStack,
    Stat,
    StatLabel,
    StatNumber,
    StatHelpText,
    Badge
} from '@chakra-ui/react';
import { API_URL } from './App';

const ShotTracker = () => {
    const [shots, setShots] = useState([]);
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedClub, setSelectedClub] = useState('');
    const toast = useToast();

    const clubs = ['Driver', '3W', '5W', '7W', '2H', '3H', '4H', '5H', '3I', '4I', '5I', '6I', '7I', '8I', '9I', 'PW', 'GW', 'SW', 'LW'];

    useEffect(() => {
        fetchShots();
        fetchStats();
    }, [selectedClub]);

    const fetchShots = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const url = selectedClub
                ? `${API_URL}/api/shots?club=${selectedClub}&limit=50`
                : `${API_URL}/api/shots?limit=50`;

            const response = await fetch(url, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setShots(data);
            } else {
                throw new Error('Failed to fetch shots');
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to load shot data',
                status: 'error',
                duration: 3000
            });
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const url = selectedClub
                ? `${API_URL}/api/shots/stats?club=${selectedClub}`
                : `${API_URL}/api/shots/stats`;

            const response = await fetch(url, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setStats(data);
            }
        } catch (error) {
            console.error('Failed to load stats:', error);
        }
    };

    const deleteShot = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/shots/${id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.ok) {
                toast({
                    title: 'Success',
                    description: 'Shot deleted',
                    status: 'success',
                    duration: 2000
                });
                fetchShots();
                fetchStats();
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to delete shot',
                status: 'error',
                duration: 3000
            });
        }
    };

    if (loading && shots.length === 0) {
        return (
            <Container maxW="container.xl" py={8}>
                <Box textAlign="center" py={10}>
                    <Spinner size="xl" />
                </Box>
            </Container>
        );
    }

    return (
        <Container maxW="container.xl" py={8}>
            <VStack spacing={8} align="stretch">
                <Box>
                    <Heading size="lg" mb={4}>Shot Tracker</Heading>
                    <HStack>
                        <Select
                            placeholder="All Clubs"
                            value={selectedClub}
                            onChange={(e) => setSelectedClub(e.target.value)}
                            maxW="200px"
                        >
                            {clubs.map(club => (
                                <option key={club} value={club}>{club}</option>
                            ))}
                        </Select>
                        <Button onClick={fetchShots} isLoading={loading}>
                            Refresh
                        </Button>
                    </HStack>
                </Box>

                {stats.length > 0 && (
                    <Box>
                        <Heading size="md" mb={4}>Statistics</Heading>
                        <HStack spacing={4} overflowX="auto" pb={4}>
                            {stats.map(stat => (
                                <Box
                                    key={stat._id}
                                    p={4}
                                    bg="white"
                                    borderRadius="md"
                                    boxShadow="sm"
                                    minW="200px"
                                >
                                    <Text fontWeight="bold" mb={2}>{stat._id}</Text>
                                    <VStack align="start" spacing={1}>
                                        <Text fontSize="sm">
                                            Carry: {stat.avgCarryDistance?.toFixed(1) || 'N/A'} yds
                                        </Text>
                                        <Text fontSize="sm">
                                            Club Speed: {stat.avgClubSpeed?.toFixed(1) || 'N/A'} mph
                                        </Text>
                                        <Text fontSize="sm">
                                            Smash: {stat.avgSmashFactor?.toFixed(2) || 'N/A'}
                                        </Text>
                                        <Badge colorScheme="blue">{stat.count} shots</Badge>
                                    </VStack>
                                </Box>
                            ))}
                        </HStack>
                    </Box>
                )}

                <Box>
                    <Heading size="md" mb={4}>Recent Shots</Heading>
                    {shots.length === 0 ? (
                        <Text>No shots recorded yet. Upload your launch monitor data to get started!</Text>
                    ) : (
                        <Box overflowX="auto">
                            <Table variant="simple" size="sm">
                                <Thead>
                                    <Tr>
                                        <Th>Date</Th>
                                        <Th>Club</Th>
                                        <Th isNumeric>Club Speed</Th>
                                        <Th isNumeric>Ball Speed</Th>
                                        <Th isNumeric>Smash</Th>
                                        <Th isNumeric>Launch</Th>
                                        <Th isNumeric>Spin</Th>
                                        <Th isNumeric>Carry</Th>
                                        <Th isNumeric>Offline</Th>
                                        <Th>Quality</Th>
                                        <Th>Actions</Th>
                                    </Tr>
                                </Thead>
                                <Tbody>
                                    {shots.map(shot => (
                                        <Tr key={shot._id}>
                                            <Td>{new Date(shot.createdAt).toLocaleDateString()}</Td>
                                            <Td fontWeight="bold">{shot.club}</Td>
                                            <Td isNumeric>{shot.clubSpeed?.toFixed(1)}</Td>
                                            <Td isNumeric>{shot.ballSpeed?.toFixed(1)}</Td>
                                            <Td isNumeric>{shot.smashFactor?.toFixed(2)}</Td>
                                            <Td isNumeric>{shot.launchAngle?.toFixed(1)}°</Td>
                                            <Td isNumeric>{shot.spinRate?.toFixed(0)}</Td>
                                            <Td isNumeric>{shot.carryDistance?.toFixed(0)}</Td>
                                            <Td isNumeric>{shot.offline?.toFixed(0)}</Td>
                                            <Td>
                                                <Badge
                                                    colorScheme={
                                                        shot.quality === 'excellent' ? 'green' :
                                                        shot.quality === 'good' ? 'blue' :
                                                        shot.quality === 'average' ? 'yellow' : 'red'
                                                    }
                                                >
                                                    {shot.quality}
                                                </Badge>
                                            </Td>
                                            <Td>
                                                <Button
                                                    size="xs"
                                                    colorScheme="red"
                                                    onClick={() => deleteShot(shot._id)}
                                                >
                                                    Delete
                                                </Button>
                                            </Td>
                                        </Tr>
                                    ))}
                                </Tbody>
                            </Table>
                        </Box>
                    )}
                </Box>
            </VStack>
        </Container>
    );
};

export default ShotTracker;
