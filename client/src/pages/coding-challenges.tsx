import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CodingChallenge from "../components/CodingChallenge";

export default function CodingChallenges() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [selectedTopic, setSelectedTopic] = useState<string>("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(0);
  const limit = 6;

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

  const { data: challenges = [], isLoading: challengesLoading, refetch } = useQuery({
    queryKey: [
      "/api/challenges",
      {
        limit: limit.toString(),
        offset: (currentPage * limit).toString(),
        topic: selectedTopic || "",
        difficulty: selectedDifficulty || ""
      }
    ],
    retry: false,
  });

  const { data: userAttempts = [] } = useQuery({
    queryKey: ["/api/attempts/challenges"],
    retry: false,
  });

  const handleFilterChange = () => {
    setCurrentPage(0);
    refetch();
  };

  const handleLoadMore = () => {
    setCurrentPage(prev => prev + 1);
  };

  const getAttemptStats = (challengeId: string) => {
    const attempts = (userAttempts as any).filter((attempt: any) => attempt.challengeId === challengeId);
    const completedAttempts = attempts.filter((attempt: any) => attempt.isCompleted);
    return {
      totalAttempts: attempts.length,
      completed: completedAttempts.length > 0,
      bestScore: attempts.length > 0 ? Math.max(...attempts.map((a: any) => a.testsPassed || 0)) : 0,
    };
  };

  if (challengesLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading challenges...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-page-title">
          Coding Challenges
        </h1>
        <p className="text-gray-600">
          Test your Salesforce development skills with real-world coding problems and interactive challenges.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
                <i className="fas fa-code text-purple-600 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-total-challenges">
                  {challenges.length}
                </p>
                <p className="text-gray-500 text-sm">Available</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                <i className="fas fa-check-circle text-green-600 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-completed-challenges">
                  {userAttempts.filter((a: any) => a.isCompleted).length}
                </p>
                <p className="text-gray-500 text-sm">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                <i className="fas fa-play text-blue-600 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-attempted-challenges">
                  {userAttempts.length}
                </p>
                <p className="text-gray-500 text-sm">Attempted</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center mr-4">
                <i className="fas fa-trophy text-yellow-600 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-total-xp-earned">
                  {userAttempts.reduce((sum: number, attempt: any) => sum + (attempt.xpEarned || 0), 0)}
                </p>
                <p className="text-gray-500 text-sm">XP Earned</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {/* Topic Filter */}
            <Select value={selectedTopic} onValueChange={(value) => {
              setSelectedTopic(value);
              handleFilterChange();
            }}>
              <SelectTrigger className="w-48" data-testid="select-topic">
                <SelectValue placeholder="All Topics" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Topics</SelectItem>
                <SelectItem value="apex">Apex</SelectItem>
                <SelectItem value="lwc">LWC</SelectItem>
                <SelectItem value="triggers">Triggers</SelectItem>
                <SelectItem value="soql">SOQL</SelectItem>
                <SelectItem value="security">Security</SelectItem>
                <SelectItem value="flows">Flows</SelectItem>
                <SelectItem value="integration">Integration</SelectItem>
              </SelectContent>
            </Select>

            {/* Difficulty Filter */}
            <Select value={selectedDifficulty} onValueChange={(value) => {
              setSelectedDifficulty(value);
              handleFilterChange();
            }}>
              <SelectTrigger className="w-48" data-testid="select-difficulty">
                <SelectValue placeholder="All Difficulties" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Difficulties</SelectItem>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={() => {
              setSelectedTopic("");
              setSelectedDifficulty("");
              setCurrentPage(0);
              refetch();
            }} data-testid="button-clear-filters">
              <i className="fas fa-times mr-2"></i>Clear Filters
            </Button>

            {/* Quick Filter Buttons */}
            <div className="flex space-x-2 ml-auto">
              <Button variant="outline" size="sm" data-testid="button-filter-new">
                <i className="fas fa-star mr-1"></i>New
              </Button>
              <Button variant="outline" size="sm" data-testid="button-filter-attempted">
                <i className="fas fa-clock mr-1"></i>Attempted
              </Button>
              <Button variant="outline" size="sm" data-testid="button-filter-completed">
                <i className="fas fa-check mr-1"></i>Completed
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Challenges Grid */}
      <div className="space-y-6">
        {(challenges as any).length > 0 ? (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(challenges as any).map((challenge: any) => {
                const stats = getAttemptStats(challenge.id);
                return (
                  <div key={challenge.id} className="relative">
                    {stats.completed && (
                      <div className="absolute top-2 right-2 z-10">
                        <div className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
                          <i className="fas fa-check text-xs"></i>
                        </div>
                      </div>
                    )}
                    <CodingChallenge challenge={challenge} />
                    {stats.totalAttempts > 0 && (
                      <div className="mt-2 text-xs text-gray-500 text-center">
                        {stats.totalAttempts} attempt{stats.totalAttempts > 1 ? 's' : ''} • 
                        Best score: {stats.bestScore} tests passed
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            
            {/* Load More Button */}
            {(challenges as any).length >= limit && (
              <div className="text-center">
                <Button onClick={handleLoadMore} data-testid="button-load-more">
                  <i className="fas fa-plus mr-2"></i>Load More Challenges
                </Button>
              </div>
            )}
          </>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <i className="fas fa-code text-gray-400 text-4xl mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Challenges Found</h3>
              <p className="text-gray-600 mb-4">
                No challenges match your current filters. Try adjusting your selection.
              </p>
              <Button variant="outline" onClick={() => {
                setSelectedTopic("");
                setSelectedDifficulty("");
                setCurrentPage(0);
                refetch();
              }} data-testid="button-reset-filters">
                Show All Challenges
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6">
        <Button className="w-14 h-14 rounded-full shadow-lg bg-purple-600 hover:bg-purple-700" data-testid="button-random-challenge">
          <i className="fas fa-random"></i>
        </Button>
      </div>
    </div>
  );
}
