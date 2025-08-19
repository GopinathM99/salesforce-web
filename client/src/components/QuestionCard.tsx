import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface QuestionCardProps {
  question: {
    id: string;
    title: string;
    content: string;
    topic: string;
    difficulty: string;
    xpReward: number;
    estimatedTime: number;
    attemptCount: number;
    completionCount: number;
    explanation?: string;
    answer?: string;
  };
}

export default function QuestionCard({ question }: QuestionCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [showAnswer, setShowAnswer] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const submitAnswerMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/attempts/questions", {
        questionId: question.id,
        userAnswer,
        isCompleted: true,
        xpEarned: question.xpReward,
      });
    },
    onSuccess: () => {
      toast({
        title: "Answer Submitted!",
        description: `You earned ${question.xpReward} XP for completing this question.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      setShowAnswer(true);
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
        description: "Failed to submit answer. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case "easy": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "hard": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getTopicColor = (topic: string) => {
    switch (topic.toLowerCase()) {
      case "apex": return "bg-blue-100 text-blue-800";
      case "lwc": return "bg-purple-100 text-purple-800";
      case "soql": return "bg-green-100 text-green-800";
      case "triggers": return "bg-orange-100 text-orange-800";
      case "security": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-semibold text-gray-900 line-clamp-2">
            {question.title}
          </CardTitle>
          <div className="flex space-x-2 ml-4">
            <Badge className={getDifficultyColor(question.difficulty)}>
              {question.difficulty}
            </Badge>
            <Badge className={getTopicColor(question.topic)}>
              {question.topic}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          <p className="text-gray-600 line-clamp-3">{question.content}</p>
          
          <div className="flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center space-x-4">
              <span className="flex items-center">
                <i className="fas fa-clock mr-1"></i>
                {question.estimatedTime} min
              </span>
              <span className="flex items-center">
                <i className="fas fa-star mr-1 text-yellow-500"></i>
                {question.xpReward} XP
              </span>
              <span className="flex items-center">
                <i className="fas fa-users mr-1"></i>
                {question.attemptCount} attempts
              </span>
            </div>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" data-testid={`button-practice-${question.id}`}>
                  <i className="fas fa-play mr-2"></i>Practice
                </Button>
              </DialogTrigger>
              
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center justify-between">
                    <span>{question.title}</span>
                    <div className="flex space-x-2">
                      <Badge className={getDifficultyColor(question.difficulty)}>
                        {question.difficulty}
                      </Badge>
                      <Badge className={getTopicColor(question.topic)}>
                        {question.topic}
                      </Badge>
                    </div>
                  </DialogTitle>
                </DialogHeader>
                
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Question</h3>
                    <div className="prose prose-sm max-w-none">
                      <p className="text-gray-700 whitespace-pre-wrap">{question.content}</p>
                    </div>
                  </div>
                  
                  {!showAnswer && (
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Your Answer</h3>
                      <textarea
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        placeholder="Type your answer here..."
                        className="w-full h-32 p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        data-testid="textarea-answer"
                      />
                      <div className="flex justify-between items-center mt-4">
                        <div className="text-sm text-gray-500">
                          <i className="fas fa-star mr-1 text-yellow-500"></i>
                          {question.xpReward} XP reward
                        </div>
                        <div className="space-x-2">
                          <Button
                            variant="outline"
                            onClick={() => setShowAnswer(true)}
                            data-testid="button-show-answer"
                          >
                            Show Answer
                          </Button>
                          <Button
                            onClick={() => submitAnswerMutation.mutate()}
                            disabled={submitAnswerMutation.isPending || !userAnswer.trim()}
                            data-testid="button-submit-answer"
                          >
                            {submitAnswerMutation.isPending ? (
                              <>
                                <i className="fas fa-spinner fa-spin mr-2"></i>
                                Submitting...
                              </>
                            ) : (
                              <>
                                <i className="fas fa-check mr-2"></i>
                                Submit Answer
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {showAnswer && (
                    <div className="space-y-4">
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <h3 className="font-semibold text-green-900 mb-2">
                          <i className="fas fa-check-circle mr-2"></i>
                          Correct Answer
                        </h3>
                        <div className="prose prose-sm max-w-none">
                          <p className="text-green-800 whitespace-pre-wrap">
                            {question.answer || "Answer not available"}
                          </p>
                        </div>
                      </div>
                      
                      {question.explanation && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <h3 className="font-semibold text-blue-900 mb-2">
                            <i className="fas fa-lightbulb mr-2"></i>
                            Explanation
                          </h3>
                          <div className="prose prose-sm max-w-none">
                            <p className="text-blue-800 whitespace-pre-wrap">
                              {question.explanation}
                            </p>
                          </div>
                        </div>
                      )}
                      
                      {userAnswer && (
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                          <h3 className="font-semibold text-gray-900 mb-2">
                            <i className="fas fa-user mr-2"></i>
                            Your Answer
                          </h3>
                          <p className="text-gray-700 whitespace-pre-wrap">{userAnswer}</p>
                        </div>
                      )}
                      
                      <div className="flex justify-end">
                        <Button onClick={() => setIsOpen(false)} data-testid="button-close-dialog">
                          <i className="fas fa-times mr-2"></i>
                          Close
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}