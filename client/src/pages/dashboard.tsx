import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import QuestionCard from "../components/QuestionCard";
import CodingChallenge from "../components/CodingChallenge";
import ProgressChart from "../components/ProgressChart";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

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

  const { data: userStats = {}, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
    retry: false,
  });

  const { data: questions = [] } = useQuery({
    queryKey: ["/api/questions", { limit: "2" }],
    retry: false,
  });

  const { data: challenges = [] } = useQuery({
    queryKey: ["/api/challenges", { limit: "2" }],
    retry: false,
  });

  const { data: achievements = [] } = useQuery({
    queryKey: ["/api/achievements"],
    retry: false,
  });

  const { data: leaderboard = [] } = useQuery({
    queryKey: ["/api/leaderboard", { limit: "3" }],
    retry: false,
  });

  if (statsLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = (userStats as any) || {};
  const user = stats.user || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-8 text-white mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h2 className="text-3xl font-bold mb-2" data-testid="text-welcome">
              Welcome back, {user.firstName || 'Student'}! 👋
            </h2>
            <p className="text-blue-100 text-lg">Ready to level up your Salesforce skills?</p>
          </div>
          <div className="mt-4 md:mt-0 flex space-x-4">
            <Button className="bg-white text-blue-600 hover:bg-gray-50" data-testid="button-continue-learning">
              <i className="fas fa-play mr-2"></i>Continue Learning
            </Button>
            <Button variant="outline" className="border-white text-white hover:bg-white hover:text-blue-600" data-testid="button-schedule-practice">
              <i className="fas fa-calendar mr-2"></i>Schedule Practice
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Total XP</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-total-xp">
                  {(stats as any).totalXP || 0}
                </p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-star text-blue-600 text-xl"></i>
              </div>
            </div>
            <div className="mt-4">
              <span className="text-green-600 font-medium text-sm">Keep learning!</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Questions Completed</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-questions-completed">
                  {(stats as any).questionsCompleted || 0}
                </p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-question-circle text-green-600 text-xl"></i>
              </div>
            </div>
            <div className="mt-4">
              <Progress value={(stats as any).accuracyRate || 0} className="h-2" />
              <p className="text-sm text-gray-500 mt-1">{(stats as any).accuracyRate || 0}% accuracy rate</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Coding Challenges</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-challenges-completed">
                  {(stats as any).challengesCompleted || 0}
                </p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-code text-purple-600 text-xl"></i>
              </div>
            </div>
            <div className="mt-4">
              <span className="text-purple-600 font-medium text-sm">New challenges available</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Study Streak</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-study-streak">
                  {(stats as any).studyStreak || 0} days
                </p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-fire text-orange-600 text-xl"></i>
              </div>
            </div>
            <div className="mt-4">
              <span className="text-orange-600 font-medium text-sm">Keep it up! 🔥</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Q&A and Challenges */}
        <div className="lg:col-span-2">
          {/* Recent Q&A */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center">
                  <i className="fas fa-question-circle text-blue-600 mr-2"></i>
                  Recent Questions
                </CardTitle>
                <Button variant="outline" size="sm" data-testid="button-view-all-questions">
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {questions && (questions as any).length > 0 ? (
                <div className="space-y-4">
                  {(questions as any).slice(0, 2).map((question: any) => (
                    <QuestionCard key={question.id} question={question} />
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No questions available yet.</p>
              )}
            </CardContent>
          </Card>

          {/* Recent Challenges */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center">
                  <i className="fas fa-code text-purple-600 mr-2"></i>
                  Coding Challenges
                </CardTitle>
                <Button variant="outline" size="sm" data-testid="button-view-all-challenges">
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {challenges && (challenges as any).length > 0 ? (
                <div className="space-y-4">
                  {(challenges as any).slice(0, 2).map((challenge: any) => (
                    <CodingChallenge key={challenge.id} challenge={challenge} />
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No challenges available yet.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* Recent Achievements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <i className="fas fa-trophy text-yellow-500 mr-2"></i>
                Recent Achievements
              </CardTitle>
            </CardHeader>
            <CardContent>
              {achievements && (achievements as any).length > 0 ? (
                <div className="space-y-3">
                  {(achievements as any).slice(0, 3).map((achievement: any) => (
                    <div key={achievement.id} className="flex items-center space-x-3">
                      <div className="h-10 w-10 bg-yellow-100 rounded-full flex items-center justify-center">
                        <i className="fas fa-trophy text-yellow-600"></i>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900" data-testid={`text-achievement-${achievement.id}`}>
                          {achievement.achievementName}
                        </p>
                        <p className="text-xs text-gray-500">{achievement.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No achievements yet. Keep practicing!</p>
              )}
            </CardContent>
          </Card>

          {/* Progress Chart */}
          <ProgressChart progressData={(stats as any).progressByTopic || []} />

          {/* Leaderboard */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <i className="fas fa-medal text-amber-500 mr-2"></i>
                Leaderboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              {leaderboard && (leaderboard as any).length > 0 ? (
                <div className="space-y-3">
                  {(leaderboard as any).map((user: any, index: number) => (
                    <div key={user.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          index === 0 ? 'bg-yellow-100 text-yellow-800' :
                          index === 1 ? 'bg-gray-100 text-gray-800' :
                          'bg-orange-100 text-orange-800'
                        }`}>
                          {index + 1}
                        </span>
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                          index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' :
                          index === 1 ? 'bg-gradient-to-br from-gray-400 to-gray-600' :
                          'bg-gradient-to-br from-orange-400 to-orange-600'
                        }`}>
                          {(user.firstName?.[0] || '') + (user.lastName?.[0] || '')}
                        </div>
                        <span className="font-medium text-gray-900" data-testid={`text-leaderboard-user-${index}`}>
                          {user.firstName} {user.lastName}
                        </span>
                      </div>
                      <span className={`text-sm font-bold ${
                        index === 0 ? 'text-yellow-600' :
                        index === 1 ? 'text-gray-600' :
                        'text-orange-600'
                      }`} data-testid={`text-leaderboard-xp-${index}`}>
                        {user.totalXP} XP
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No leaderboard data available.</p>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <i className="fas fa-zap text-blue-500 mr-2"></i>
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button variant="outline" className="w-full justify-start" data-testid="button-random-question">
                  <i className="fas fa-random mr-2"></i>
                  Random Question
                </Button>
                <Button variant="outline" className="w-full justify-start" data-testid="button-5min-challenge">
                  <i className="fas fa-clock mr-2"></i>
                  5-Minute Challenge
                </Button>
                <Button variant="outline" className="w-full justify-start" data-testid="button-review-bookmarks">
                  <i className="fas fa-bookmark mr-2"></i>
                  Review Bookmarks
                </Button>
                <Button variant="outline" className="w-full justify-start" data-testid="button-mock-interview">
                  <i className="fas fa-microphone mr-2"></i>
                  Mock Interview
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
