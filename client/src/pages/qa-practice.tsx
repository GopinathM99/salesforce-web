import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import QuestionCard from "@/components/QuestionCard";

export default function QAPractice() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [selectedTopic, setSelectedTopic] = useState<string>("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(0);
  const limit = 10;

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

  const { data: questions = [], isLoading: questionsLoading, refetch } = useQuery({
    queryKey: [
      "/api/questions",
      `limit=${limit}`,
      `offset=${currentPage * limit}`,
      selectedTopic ? `topic=${selectedTopic}` : "",
      selectedDifficulty ? `difficulty=${selectedDifficulty}` : "",
    ].filter(Boolean).join("&"),
    retry: false,
  });

  const { data: searchResults = [] } = useQuery({
    queryKey: ["/api/questions/search", `q=${searchQuery}`],
    enabled: searchQuery.length > 2,
    retry: false,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Search results will be automatically fetched via the query
    }
  };

  const handleLoadMore = () => {
    setCurrentPage(prev => prev + 1);
  };

  const handleFilterChange = () => {
    setCurrentPage(0);
    refetch();
  };

  const displayQuestions = searchQuery.length > 2 ? searchResults : questions;

  if (questionsLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading questions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-page-title">
          Q&A Practice
        </h1>
        <p className="text-gray-600">
          Practice with comprehensive Salesforce interview questions across all topics and difficulty levels.
        </p>
      </div>

      {/* Filters and Search */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Filters & Search</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4">
            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1 min-w-64">
              <div className="relative">
                <Input
                  type="search"
                  placeholder="Search questions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-questions"
                />
                <i className="fas fa-search absolute left-3 top-3 text-gray-400"></i>
              </div>
            </form>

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
                <SelectItem value="admin">Admin</SelectItem>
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
              setSearchQuery("");
              setCurrentPage(0);
              refetch();
            }} data-testid="button-clear-filters">
              <i className="fas fa-times mr-2"></i>Clear Filters
            </Button>
          </div>

          {(selectedTopic || selectedDifficulty || searchQuery) && (
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span>Active filters:</span>
              {selectedTopic && (
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  Topic: {selectedTopic}
                </span>
              )}
              {selectedDifficulty && (
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                  Difficulty: {selectedDifficulty}
                </span>
              )}
              {searchQuery && (
                <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded">
                  Search: "{searchQuery}"
                </span>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Questions List */}
      <div className="space-y-6">
        {displayQuestions.length > 0 ? (
          <>
            {displayQuestions.map((question: any) => (
              <QuestionCard key={question.id} question={question} />
            ))}
            
            {/* Load More Button */}
            {!searchQuery && questions.length >= limit && (
              <div className="text-center">
                <Button onClick={handleLoadMore} data-testid="button-load-more">
                  <i className="fas fa-plus mr-2"></i>Load More Questions
                </Button>
              </div>
            )}
          </>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <i className="fas fa-search text-gray-400 text-4xl mb-4"></i>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Questions Found</h3>
              <p className="text-gray-600 mb-4">
                {searchQuery 
                  ? `No questions match your search for "${searchQuery}"`
                  : "No questions match your current filters"
                }
              </p>
              <Button variant="outline" onClick={() => {
                setSelectedTopic("");
                setSelectedDifficulty("");
                setSearchQuery("");
                setCurrentPage(0);
                refetch();
              }} data-testid="button-reset-search">
                Show All Questions
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Quick Actions Sidebar */}
      <div className="fixed bottom-6 right-6 space-y-3">
        <Button className="w-12 h-12 rounded-full shadow-lg" data-testid="button-random-question">
          <i className="fas fa-random"></i>
        </Button>
        <Button className="w-12 h-12 rounded-full shadow-lg bg-green-600 hover:bg-green-700" data-testid="button-bookmarks">
          <i className="fas fa-bookmark"></i>
        </Button>
      </div>
    </div>
  );
}
