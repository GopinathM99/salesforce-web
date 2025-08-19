import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function ProgressPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: userStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
    retry: false,
  });

  const { data: achievements = [] } = useQuery({
    queryKey: ["/api/achievements"],
    retry: false,
  });

  const { data: questionAttempts = [] } = useQuery({
    queryKey: ["/api/attempts/questions"],
    retry: false,
  });

  const { data: challengeAttempts = [] } = useQuery({
    queryKey: ["/api/attempts/challenges"],
    retry: false,
  });

  const { data: leaderboard = [] } = useQuery({
    queryKey: ["/api/leaderboard", "limit=20"],
    retry: false,
  });

  if (statsLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading progress...</p>
        </div>
      </div>
    );
  }

  const stats = userStats || {};
  const progressByTopic = stats.progressByTopic || [];

  // Calculate weekly activity
  const getWeeklyActivity = () => {
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    
    const recentQuestions = questionAttempts.filter((attempt: any) => 
      new Date(attempt.attemptedAt) >= lastWeek
    );
    const recentChallenges = challengeAttempts.filter((attempt: any) => 
      new Date(attempt.attemptedAt) >= lastWeek
    );

    return {
      questions: recentQuestions.length,
      challenges: recentChallenges.length,
      total: recentQuestions.length + recentChallenges.length,
    };
  };

  const weeklyActivity = getWeeklyActivity();

  // Get user rank in leaderboard
  const userRank = leaderboard.findIndex((u: any) => u.id === user?.id) + 1;

  const getTopicProgress = (topic: string) => {
    const topicData = progressByTopic.find((p: any) => p.topic === topic);
    const questionsCompleted = topicData?.questionsCompleted || 0;
    const challengesCompleted = topicData?.challengesCompleted || 0;
    const accuracy = topicData?.accuracyRate || 0;
    
    // Calculate overall progress (questions worth 10 points each, challenges worth 50)
    const totalPoints = (questionsCompleted * 10) + (challengesCompleted * 50);
    const maxPoints = 500; // Assumed maximum for visualization
    const progressPercent = Math.min((totalPoints / maxPoints) * 100, 100);

    return {
      questionsCompleted,
      challengesCompleted,
      accuracy,
      totalPoints,
      progressPercent,
    };
  };

  const topics = [
    { name: 'Apex', icon: 'fa-code', color: 'blue' },
    { name: 'LWC', icon: 'fa-bolt', color: 'green' },
    { name: 'SOQL', icon: 'fa-database', color: 'purple' },
    { name: 'Triggers', icon: 'fa-cogs', color: 'orange' },
    { name: 'Security', icon: 'fa-shield-alt', color: 'red' },
    { name: 'Flows', icon: 'fa-project-diagram', color: 'indigo' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-page-title">
          Your Progress
        </h1>
        <p className="text-gray-600">
          Track your learning journey and see how you're improving across different Salesforce topics.
        </p>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                <i className="fas fa-star text-blue-600 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-total-xp">
                  {stats.totalXP || 0}
                </p>
                <p className="text-gray-500 text-sm">Total XP</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                <i className="fas fa-bullseye text-green-600 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-accuracy-rate">
                  {stats.accuracyRate || 0}%
                </p>
                <p className="text-gray-500 text-sm">Accuracy Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
                <i className="fas fa-fire text-orange-600 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-study-streak">
                  {stats.studyStreak || 0}
                </p>
                <p className="text-gray-500 text-sm">Day Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
                <i className="fas fa-medal text-purple-600 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-leaderboard-rank">
                  #{userRank || 'N/A'}
                </p>
                <p className="text-gray-500 text-sm">Global Rank</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Topic Progress */}
        <div className="lg:col-span-2">
          {/* Topic Progress Cards */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Progress by Topic</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {topics.map((topic) => {
                  const progress = getTopicProgress(topic.name.toLowerCase());
                  return (
                    <div key={topic.name} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                          <div className={`h-8 w-8 bg-${topic.color}-100 rounded-lg flex items-center justify-center mr-3`}>
                            <i className={`fas ${topic.icon} text-${topic.color}-600`}></i>
                          </div>
                          <h3 className="font-semibold text-gray-900" data-testid={`text-topic-${topic.name.toLowerCase()}`}>
                            {topic.name}
                          </h3>
                        </div>
                        <span className="text-sm font-medium text-gray-600">
                          {Math.round(progress.progressPercent)}%
                        </span>
                      </div>
                      
                      <Progress value={progress.progressPercent} className="mb-3" />
                      
                      <div className="grid grid-cols-3 gap-3 text-sm text-gray-600">
                        <div className="text-center">
                          <p className="font-medium text-gray-900" data-testid={`text-questions-${topic.name.toLowerCase()}`}>
                            {progress.questionsCompleted}
                          </p>
                          <p>Questions</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-gray-900" data-testid={`text-challenges-${topic.name.toLowerCase()}`}>
                            {progress.challengesCompleted}
                          </p>
                          <p>Challenges</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-gray-900" data-testid={`text-accuracy-${topic.name.toLowerCase()}`}>
                            {progress.accuracy}%
                          </p>
                          <p>Accuracy</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Weekly Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-6 text-center">
                <div>
                  <p className="text-3xl font-bold text-blue-600" data-testid="text-weekly-questions">
                    {weeklyActivity.questions}
                  </p>
                  <p className="text-gray-600">Questions Answered</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-purple-600" data-testid="text-weekly-challenges">
                    {weeklyActivity.challenges}
                  </p>
                  <p className="text-gray-600">Challenges Attempted</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-green-600" data-testid="text-weekly-total">
                    {weeklyActivity.total}
                  </p>
                  <p className="text-gray-600">Total Activities</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Achievements & Leaderboard */}
        <div className="space-y-6">
          {/* Recent Achievements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <i className="fas fa-trophy text-yellow-500 mr-2"></i>
                Achievements
              </CardTitle>
            </CardHeader>
            <CardContent>
              {achievements.length > 0 ? (
                <div className="space-y-3">
                  {achievements.slice(0, 5).map((achievement: any) => (
                    <div key={achievement.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg">
                      <div className="h-10 w-10 bg-yellow-100 rounded-full flex items-center justify-center">
                        <i className="fas fa-trophy text-yellow-600"></i>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900" data-testid={`text-achievement-${achievement.id}`}>
                          {achievement.achievementName}
                        </p>
                        <p className="text-xs text-gray-500">{achievement.description}</p>
                      </div>
                      {achievement.xpReward > 0 && (
                        <Badge variant="secondary">
                          +{achievement.xpReward} XP
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <i className="fas fa-trophy text-gray-400 text-3xl mb-3"></i>
                  <p className="text-gray-500">No achievements yet</p>
                  <p className="text-sm text-gray-400">Keep practicing to earn your first achievement!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Leaderboard Position */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <i className="fas fa-medal text-amber-500 mr-2"></i>
                Your Position
              </CardTitle>
            </CardHeader>
            <CardContent>
              {userRank > 0 ? (
                <div className="text-center">
                  <div className="text-4xl font-bold text-amber-600 mb-2">#{userRank}</div>
                  <p className="text-gray-600 mb-4">Global Ranking</p>
                  <div className="bg-amber-50 rounded-lg p-4">
                    <p className="text-sm text-amber-800">
                      You're in the top {Math.round((userRank / leaderboard.length) * 100)}% of all users!
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <i className="fas fa-medal text-gray-400 text-3xl mb-3"></i>
                  <p className="text-gray-500">Not ranked yet</p>
                  <p className="text-sm text-gray-400">Complete more challenges to join the leaderboard!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Study Goals */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <i className="fas fa-target text-green-500 mr-2"></i>
                Study Goals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Daily Questions</span>
                    <span>3/5</span>
                  </div>
                  <Progress value={60} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Weekly Challenges</span>
                    <span>2/3</span>
                  </div>
                  <Progress value={67} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Monthly XP Goal</span>
                    <span>{stats.totalXP || 0}/1000</span>
                  </div>
                  <Progress value={((stats.totalXP || 0) / 1000) * 100} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
