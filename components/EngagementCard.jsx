import React from 'react';
import {
  Card,
  VStack,
  HStack,
  Heading,
  Text,
  Badge,
  Box,
  Progress,
  Flex
} from '@chakra-ui/react';
import { Calendar, DollarSign, MapPin, Users, Mail } from 'lucide-react';

const EngagementCard = ({ engagement, teamMembers = [] }) => {
  const getStatusColor = (status) => {
    const colors = {
      'Signed': 'green',
      'Scoping': 'orange',
      'Active Delivery': 'blue',
      'On Hold': 'purple',
      'Completed': 'gray'
    };
    return colors[status] || 'gray';
  };

  const getOnboardingColor = (status) => {
    const colors = {
      'Not Started': 'red',
      'HR Orientation': 'orange',
      'Technical Training': 'yellow',
      'Shadowing': 'blue',
      'Fully Certified': 'green'
    };
    return colors[status] || 'gray';
  };

  const assignedTeamIds = engagement.assignedTeam?.linkedItems?.map(item => item.id) || [];
  const assignedMembers = teamMembers.filter(member => 
    assignedTeamIds.includes(member.id)
  );

  const fullyCertifiedCount = assignedMembers.filter(
    m => m.onboardingStatus === 'Fully Certified'
  ).length;
  const onboardingProgress = assignedMembers.length > 0 
    ? Math.round((fullyCertifiedCount / assignedMembers.length) * 100)
    : 0;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(value || 0);
  };

  const formatDateRange = (timeline) => {
    if (!timeline?.from || !timeline?.to) return 'No timeline set';
    const from = new Date(timeline.from).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const to = new Date(timeline.to).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return `${from} - ${to}`;
  };

  return (
    <Card.Root
      bg="bg"
      borderRadius="xl"
      shadow="sm"
      _hover={{ shadow: 'lg', transform: 'translateY(-2px)' }}
      transition="all 0.2s ease"
    >
      <Card.Body p={6}>
        <VStack align="stretch" gap={4}>
          <Flex justify="space-between" align="start">
            <VStack align="start" gap={2} flex={1}>
              <Heading size="md" color="fg">{engagement.name}</Heading>
              <HStack gap={2}>
                <Badge colorPalette={getStatusColor(engagement.contractStatus)}>
                  {engagement.contractStatus || 'Unknown'}
                </Badge>
                {engagement.region && (
                  <Badge variant="outline" colorPalette="gray">
                    {engagement.region[0]}
                  </Badge>
                )}
              </HStack>
            </VStack>
            <Text fontSize="2xl" fontWeight="bold" color="blue.600">
              {formatCurrency(engagement.contractValue)}
            </Text>
          </Flex>

          <VStack align="stretch" gap={3}>
            <HStack gap={2} color="fg.muted" fontSize="sm">
              <Calendar size={16} />
              <Text>{formatDateRange(engagement.engagementTimeline)}</Text>
            </HStack>

            {engagement.clientContact?.email && (
              <HStack gap={2} color="fg.muted" fontSize="sm">
                <Mail size={16} />
                <Text>{engagement.clientContact.email}</Text>
              </HStack>
            )}

            {assignedMembers.length > 0 && (
              <Box>
                <HStack justify="space-between" mb={2}>
                  <HStack gap={2} color="fg.muted" fontSize="sm">
                    <Users size={16} />
                    <Text fontWeight="medium">Team ({assignedMembers.length})</Text>
                  </HStack>
                  <Text fontSize="sm" color="fg.muted">
                    {fullyCertifiedCount}/{assignedMembers.length} certified
                  </Text>
                </HStack>
                
                <Progress.Root value={onboardingProgress} size="sm" colorPalette="green" mb={3}>
                  <Progress.Track>
                    <Progress.Range />
                  </Progress.Track>
                </Progress.Root>

                <VStack align="stretch" gap={2}>
                  {assignedMembers.map(member => (
                    <HStack key={member.id} justify="space-between" p={2} bg="bg.subtle" borderRadius="md">
                      <VStack align="start" gap={0}>
                        <Text fontSize="sm" fontWeight="medium">{member.name}</Text>
                        <Text fontSize="xs" color="fg.muted">
                          {member.role?.[0] || 'No role'}
                        </Text>
                      </VStack>
                      <Badge colorPalette={getOnboardingColor(member.onboardingStatus)} size="sm">
                        {member.onboardingStatus || 'Unknown'}
                      </Badge>
                    </HStack>
                  ))}
                </VStack>
              </Box>
            )}
          </VStack>
        </VStack>
      </Card.Body>
    </Card.Root>
  );
};

export default EngagementCard;

