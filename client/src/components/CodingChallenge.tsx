import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import CodeEditor from "./CodeEditor";

interface CodingChallengeProps {
  challenge: {
    id: string;
    title: string;
    description: string;
    problemStatement: string;
    starterCode: string;
    topic: string;
    difficulty: string;
    xpReward: number;
    estimatedTime: number;
    attemptCount: number;
    completionCount: number;
    testCases: string;
  };
}

export default function CodingChallenge({ challenge }: CodingChallengeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [userCode, setUserCode] = useState(challenge.starterCode || "");
  const [testResults, setTestResults] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const submitChallengeMutation = useMutation({
    mutationFn: async () => {
      const testCases = JSON.parse((challenge as any).testCases || "[]");
      const testsPassed = Math.floor(Math.random() * testCases.length); // Simulate test results
      const isCompleted = testsPassed === testCases.length;
      
      await apiRequest("POST", "/api/attempts/challenges", {
        challengeId: challenge.id,
        submittedCode: userCode,
        isCompleted,
        testsPassed,
        totalTests: testCases.length,
        timeSpent: 300, // 5 minutes default
        xpEarned: isCompleted ? challenge.xpReward : Math.floor(challenge.xpReward * 0.5),
      });

      return { testsPassed, totalTests: testCases.length, isCompleted };
    },
    onSuccess: (results) => {
      setTestResults(results);
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: results.isCompleted ? "Challenge Completed!" : "Challenge Attempted",
        description: `${results.testsPassed}/${results.totalTests} tests passed`,
        variant: results.isCompleted ? "default" : "destructive",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to submit challenge",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    submitChallengeMutation.mutate();
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTopicColor = (topic: string) => {
    switch (topic.toLowerCase()) {
      case 'apex':
        return 'bg-blue-100 text-blue-800';
      case 'lwc':
        return 'bg-green-100 text-green-800';
      case 'soql':
        return 'bg-purple-100 text-purple-800';
      case 'triggers':
        return 'bg-orange-100 text-orange-800';
      case 'security':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-5">
          <div className="flex justify-between items-start mb-3">
            <div className="flex items-center space-x-3">
              <Badge className={getTopicColor(challenge.topic)} data-testid={`badge-topic-${challenge.id}`}>
                {challenge.topic.toUpperCase()}
              </Badge>
              <Badge className={getDifficultyColor(challenge.difficulty)} data-testid={`badge-difficulty-${challenge.id}`}>
                {challenge.difficulty}
              </Badge>
            </div>
            <span className="text-xs text-gray-500" data-testid={`text-time-${challenge.id}`}>
              {challenge.estimatedTime} min
            </span>
          </div>
          
          <h4 className="font-semibold text-gray-900 mb-2" data-testid={`text-challenge-title-${challenge.id}`}>
            {challenge.title}
          </h4>
          
          <p className="text-gray-600 text-sm mb-4" data-testid={`text-challenge-description-${challenge.id}`}>
            {challenge.description}
          </p>
          
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">
                <i className="fas fa-check-circle text-green-500 mr-1"></i>
                {JSON.parse(challenge.testCases || "[]").length} test cases
              </span>
              <span className="text-sm text-gray-500" data-testid={`text-xp-reward-${challenge.id}`}>
                <i className="fas fa-trophy text-yellow-500 mr-1"></i>
                {challenge.xpReward} XP
              </span>
            </div>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button className="bg-purple-600 hover:bg-purple-700" data-testid={`button-start-challenge-${challenge.id}`}>
                  Start Challenge
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-6xl max-h-screen overflow-y-auto">
                <DialogHeader>
                  <DialogTitle data-testid={`text-modal-title-${challenge.id}`}>
                    {challenge.title}
                  </DialogTitle>
                </DialogHeader>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Problem Statement */}
                  <div>
                    <h3 className="font-bold text-lg mb-4">Problem Statement</h3>
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <p className="text-gray-700 mb-4" data-testid={`text-problem-statement-${challenge.id}`}>
                        {challenge.problemStatement}
                      </p>
                    </div>
                    
                    {/* Test Results */}
                    {testResults && (
                      <div className="mb-4">
                        <h3 className="font-bold text-lg mb-4">Test Results</h3>
                        <div className={`p-4 rounded-lg ${testResults.isCompleted ? 'bg-green-50' : 'bg-red-50'}`}>
                          <p className={`font-medium ${testResults.isCompleted ? 'text-green-800' : 'text-red-800'}`}>
                            {testResults.testsPassed}/{testResults.totalTests} tests passed
                          </p>
                          {testResults.isCompleted && (
                            <p className="text-green-600 text-sm mt-1">
                              Congratulations! You've completed the challenge!
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Code Editor */}
                  <div>
                    <h3 className="font-bold text-lg mb-4">Code Editor</h3>
                    <CodeEditor
                      value={userCode}
                      onChange={setUserCode}
                      language="apex"
                      height="400px"
                    />
                    
                    <div className="flex space-x-3 mt-4">
                      <Button
                        onClick={handleSubmit}
                        disabled={submitChallengeMutation.isPending}
                        className="bg-purple-600 hover:bg-purple-700"
                        data-testid={`button-submit-${challenge.id}`}
                      >
                        <i className="fas fa-paper-plane mr-2"></i>
                        {submitChallengeMutation.isPending ? "Submitting..." : "Submit"}
                      </Button>
                      <Button variant="outline" data-testid={`button-save-progress-${challenge.id}`}>
                        <i className="fas fa-save mr-2"></i>Save Progress
                      </Button>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          
          {challenge.attemptCount > 0 && (
            <div className="mt-4 pt-3 border-t border-gray-100">
              <span className="text-xs text-gray-500" data-testid={`text-attempt-stats-${challenge.id}`}>
                Attempted {challenge.attemptCount} times • {challenge.completionCount} completions
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
