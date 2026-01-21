import React, { useMemo } from 'react';
import {
  Box,
  Container,
  VStack,
  SimpleGrid,
  Heading,
  Text,
  Alert,
  Skeleton
} from '@chakra-ui/react';
import { Briefcase, Users, CheckCircle, DollarSign, TrendingUp } from 'lucide-react';
import KPICard from '@components/KPICard';
import PageHeader from '@components/PageHeader';
import ChartCard from '@components/ChartCard';
import { Bar, Pie } from '@charts';
import EngagementCard from './components/EngagementCard';
import TeamUtilizationCard from './components/TeamUtilizationCard';
import { useEngagements } from './hooks/useEngagements';
import { useTeam } from './hooks/useTeam';

const App = () => {
  const { engagements, loading: engagementsLoading, error: engagementsError } = useEngagements();
  const { team, loading: teamLoading, error: teamError } = useTeam();

  const loading = engagementsLoading || teamLoading;
  const error = engagementsError || teamError;

  const currencyFormatter = useMemo(() => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
  }, []);

  const {
    totalEngagements,
    activeEngagements,
    totalTeamMembers,
    fullyCertified,
    totalContractValue,
    overallUtilization,
    statusChartData,
    onboardingChartData,
    regionChartData,
    utilizationChartData,
    activeEngagementsList,
    teamById
  } = useMemo(() => {
    const totalEngagementsValue = engagements.length;
    const activeEngagementsListValue = engagements.filter(e =>
      e.contractStatus === 'Active Delivery' || e.contractStatus === 'Signed'
    );
    const activeEngagementsValue = activeEngagementsListValue.length;
    const totalTeamMembersValue = team.length;
    const fullyCertifiedValue = team.filter(m => m.onboardingStatus === 'Fully Certified').length;
    const totalContractValueValue = engagements.reduce((sum, e) => sum + (e.contractValue || 0), 0);

    const standardMonthlyHours = 160; // 40 hours/week × 4 weeks
    const estimatedHoursPerEngagement = 80; // Half-time allocation per engagement
    const totalAvailableHours = totalTeamMembersValue * standardMonthlyHours;
    const totalAllocatedHours = team.reduce((sum, member) => {
      const activeCount = member.activeEngagements?.linkedItems?.length || 0;
      return sum + (activeCount * estimatedHoursPerEngagement);
    }, 0);
    const overallUtilizationValue = totalAvailableHours > 0
      ? Math.round((totalAllocatedHours / totalAvailableHours) * 100)
      : 0;

    const statusCounts = engagements.reduce((acc, e) => {
      const status = e.contractStatus || 'Unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    const statusChartDataValue = Object.entries(statusCounts).map(([status, count]) => ({
      id: status,
      label: status,
      value: count
    }));

    const onboardingCounts = team.reduce((acc, m) => {
      const status = m.onboardingStatus || 'Unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    const onboardingChartDataValue = Object.entries(onboardingCounts).map(([status, count]) => ({
      id: status,
      label: status,
      value: count
    }));

    const regionCounts = engagements.reduce((acc, e) => {
      const region = e.region?.[0] || 'Unknown';
      acc[region] = (acc[region] || 0) + 1;
      return acc;
    }, {});

    const regionChartDataValue = Object.entries(regionCounts).map(([region, count]) => ({
      region,
      count
    }));

    const utilizationChartDataValue = team
      .map(member => {
        const activeCount = member.activeEngagements?.linkedItems?.length || 0;
        const allocatedHours = activeCount * estimatedHoursPerEngagement;
        const utilization = Math.min((allocatedHours / standardMonthlyHours) * 100, 100);
        return {
          name: member.name,
          utilization: Math.round(utilization)
        };
      })
      .sort((a, b) => b.utilization - a.utilization)
      .slice(0, 10); // Top 10 most utilized team members

    const teamByIdValue = team.reduce((acc, member) => {
      acc[member.id] = member;
      return acc;
    }, {});

    return {
      totalEngagements: totalEngagementsValue,
      activeEngagements: activeEngagementsValue,
      totalTeamMembers: totalTeamMembersValue,
      fullyCertified: fullyCertifiedValue,
      totalContractValue: totalContractValueValue,
      overallUtilization: overallUtilizationValue,
      statusChartData: statusChartDataValue,
      onboardingChartData: onboardingChartDataValue,
      regionChartData: regionChartDataValue,
      utilizationChartData: utilizationChartDataValue,
      activeEngagementsList: activeEngagementsListValue,
      teamById: teamByIdValue
    };
  }, [engagements, team]);

  if (error) {
    return (
      <Container maxW="7xl" py={8}>
        <Alert.Root colorPalette="red">
          <Alert.Title>Error Loading Dashboard</Alert.Title>
          <Alert.Description>{error}</Alert.Description>
        </Alert.Root>
      </Container>
    );
  }

  return (
    <Box bg="bg.dashboard" minH="100vh" w="100%">
      <Container maxW="1860px" py={8}>
        <VStack align="stretch" gap={8}>
          <PageHeader
            title="Services Dashboard"
            subtitle="Overview of all services engagements and team onboarding status"
          />

          {loading ? (
            <>
              <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap={4}>
                {[1, 2, 3, 4].map(i => (
                  <Skeleton key={i} height="120px" borderRadius="xl" />
                ))}
              </SimpleGrid>
              <SimpleGrid columns={{ base: 1, sm: 2, lg: 5 }} gap={4}>
                {[1, 2, 3, 4, 5].map(i => (
                  <Skeleton key={i} height="120px" borderRadius="xl" />
                ))}
              </SimpleGrid>
            </>
          ) : (
            <>
              <SimpleGrid columns={{ base: 1, sm: 2, lg: 5 }} gap={4}>
                <KPICard
                  value={totalEngagements}
                  label="Total Engagements"
                  icon={<Briefcase size={32} />}
                />
                <KPICard
                  value={activeEngagements}
                  label="Active Engagements"
                  icon={<CheckCircle size={32} />}
                />
                <KPICard
                  value={`${fullyCertified}/${totalTeamMembers}`}
                  label="Certified Team Members"
                  icon={<Users size={32} />}
                />
                <KPICard
                  value={currencyFormatter.format(totalContractValue)}
                  label="Total Contract Value"
                  icon={<DollarSign size={32} />}
                />
                <KPICard
                  value={`${overallUtilization}%`}
                  label="Team Utilization"
                  icon={<TrendingUp size={32} />}
                />
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, xl: 4 }} gap={4}>
                <ChartCard title="Engagements by Status" subtitle="Current distribution">
                  <Pie data={statusChartData} showLegend />
                </ChartCard>
                <ChartCard title="Team Onboarding Status" subtitle="Certification progress">
                  <Pie data={onboardingChartData} showLegend />
                </ChartCard>
                <ChartCard title="Engagements by Region" subtitle="Geographic distribution">
                  <Bar data={regionChartData} xField="region" yField="count" />
                </ChartCard>
                <ChartCard title="Team Utilization" subtitle="Top 10 team members">
                  <Bar 
                    data={utilizationChartData} 
                    xField="name" 
                    yField="utilization" 
                    seriesLabel="Utilization %"
                    layout="horizontal"
                  />
                </ChartCard>
              </SimpleGrid>

              <Box>
                <Heading size="lg" mb={4} color="fg">Active Engagements</Heading>
                {activeEngagementsList.length > 0 ? (
                  <SimpleGrid columns={{ base: 1, lg: 2, xl: 3 }} gap={4}>
                    {activeEngagementsList.map(engagement => (
                      <EngagementCard
                        key={engagement.id}
                        engagement={engagement}
                        teamById={teamById}
                      />
                    ))}
                  </SimpleGrid>
                ) : (
                  <Box p={12} bg="bg" borderRadius="xl" textAlign="center">
                    <Text color="fg.muted">No engagements found</Text>
                  </Box>
                )}
              </Box>

              <Box>
                <Heading size="lg" mb={4} color="fg">Team Utilization Details</Heading>
                {team.length > 0 ? (
                  <SimpleGrid columns={{ base: 1, md: 2, lg: 3, xl: 4 }} gap={4}>
                    {[...team]
                      .sort((a, b) => {
                        const aCount = a.activeEngagements?.linkedItems?.length || 0;
                        const bCount = b.activeEngagements?.linkedItems?.length || 0;
                        return bCount - aCount;
                      })
                      .map(member => (
                        <TeamUtilizationCard
                          key={member.id}
                          member={member}
                        />
                      ))}
                  </SimpleGrid>
                ) : (
                  <Box p={12} bg="bg" borderRadius="xl" textAlign="center">
                    <Text color="fg.muted">No team members found</Text>
                  </Box>
                )}
              </Box>
            </>
          )}
        </VStack>
      </Container>
    </Box>
  );
};

export default App;
