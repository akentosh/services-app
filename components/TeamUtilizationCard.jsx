import React from 'react';
import {
  Card,
  VStack,
  HStack,
  Heading,
  Text,
  Badge,
  Progress,
  Box
} from '@chakra-ui/react';
import { User, Briefcase, DollarSign, TrendingUp } from 'lucide-react';

const TeamUtilizationCard = ({ member, engagements = [] }) => {
  // Calculate utilization based on active engagements
  const activeEngagementIds = member.activeEngagements?.linkedItems?.map(item => item.id) || [];
  const activeEngagementsCount = activeEngagementIds.length;
  
  // Standard assumption: 40 hours/week, 4 weeks/month = 160 hours available per month
  const standardMonthlyHours = 160;
  
  // Estimate: Each engagement requires ~80 hours/month (half-time allocation)
  const estimatedHoursPerEngagement = 80;
  const allocatedHours = activeEngagementsCount * estimatedHoursPerEngagement;
  const utilizationPercentage = Math.min((allocatedHours / standardMonthlyHours) * 100, 100);
  
  const getUtilizationColor = (percentage) => {
    if (percentage >= 90) return 'red';
    if (percentage >= 70) return 'orange';
    if (percentage >= 40) return 'green';
    return 'blue';
  };

  const getUtilizationLabel = (percentage) => {
    if (percentage >= 90) return 'Over-utilized';
    if (percentage >= 70) return 'Optimal';
    if (percentage >= 40) return 'Available';
    return 'Under-utilized';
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
          <HStack justify="space-between" align="start">
            <VStack align="start" gap={1} flex={1}>
              <Heading size="sm" color="fg">{member.name}</Heading>
              <Text fontSize="xs" color="fg.muted">{member.role?.[0] || 'No role'}</Text>
            </VStack>
            <Badge colorPalette={getOnboardingColor(member.onboardingStatus)} size="sm">
              {member.onboardingStatus || 'Unknown'}
            </Badge>
          </HStack>

          <VStack align="stretch" gap={3}>
            <HStack justify="space-between">
              <HStack gap={2} color="fg.muted" fontSize="sm">
                <Briefcase size={16} />
                <Text>{activeEngagementsCount} active</Text>
              </HStack>
              {member.hourlyRate && (
                <HStack gap={2} color="fg.muted" fontSize="sm">
                  <DollarSign size={16} />
                  <Text>${member.hourlyRate}/hr</Text>
                </HStack>
              )}
            </HStack>

            <Box>
              <HStack justify="space-between" mb={2}>
                <HStack gap={2}>
                  <TrendingUp size={16} color={utilizationPercentage >= 70 ? 'green' : 'orange'} />
                  <Text fontSize="sm" fontWeight="medium" color="fg">
                    Utilization
                  </Text>
                </HStack>
                <VStack align="end" gap={0}>
                  <Text fontSize="lg" fontWeight="bold" color="fg">
                    {Math.round(utilizationPercentage)}%
                  </Text>
                  <Text fontSize="xs" color="fg.muted">
                    {getUtilizationLabel(utilizationPercentage)}
                  </Text>
                </VStack>
              </HStack>
              
              <Progress.Root 
                value={utilizationPercentage} 
                size="md" 
                colorPalette={getUtilizationColor(utilizationPercentage)}
              >
                <Progress.Track>
                  <Progress.Range />
                </Progress.Track>
              </Progress.Root>

              <HStack justify="space-between" mt={2} fontSize="xs" color="fg.muted">
                <Text>{allocatedHours}h allocated</Text>
                <Text>{standardMonthlyHours}h capacity</Text>
              </HStack>
            </Box>
          </VStack>
        </VStack>
      </Card.Body>
    </Card.Root>
  );
};

export default TeamUtilizationCard;

