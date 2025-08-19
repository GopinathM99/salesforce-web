import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface QuestionCardProps {
  question: {
    id: string;
    title: string;
    content: string;
    answer: string;
    topic: string;
    difficulty: string;
    xpReward: number;
    attemptCount: number;
    correctCount: number;
  };
}

export default function QuestionCard({ question }: QuestionCardProps) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const recordAttemptMutation = useMutation({
    mutationFn: async (isCorrect: boolean) => {
      await apiRequest("POST", "/api/attempts/questions", {
        questionId: question.id,
        isCorrect,
        timeSpent: 30, // Default time spent
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Attempt Recorded",
        description: "Your progress has been updated!",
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
        description: "Failed to record attempt",
        variant: "destructive",
      });
    },
  });

  const bookmarkMutation = useMutation({
    mutationFn: async () => {
      if (isBookmarked) {
        await apiRequest("DELETE", `/api/bookmarks?questionId=${question.id}`);
      } else {
        await apiRequest("POST", "/api/bookmarks", {
          questionId: question.id,
        });
      }
    },
    onSuccess: () => {
      setIsBookmarked(!isBookmarked);
      toast({
        title: isBookmarked ? "Bookmark Removed" : "Bookmarked",
        description: isBookmarked ? "Question removed from bookmarks" : "Question added to bookmarks",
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
        description: "Failed to update bookmark",
        variant: "destructive",
      });
    },
  });

  const handleToggleAnswer = () => {
    setShowAnswer(!showAnswer);
  };

  const handleMarkCorrect = () => {
    recordAttemptMutation.mutate(true);
  };

  const handleMarkIncorrect = () => {
    recordAttemptMutation.mutate(false);
  };

  const handleToggleBookmark = () => {
    bookmarkMutation.mutate();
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
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center space-x-3">
            <Badge className={getTopicColor(question.topic)} data-testid={`badge-topic-${question.id}`}>
              {question.topic.toUpperCase()}
            </Badge>
            <Badge className={getDifficultyColor(question.difficulty)} data-testid={`badge-difficulty-${question.id}`}>
              {question.difficulty}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleToggleBookmark}
            disabled={bookmarkMutation.isPending}
            className={isBookmarked ? "text-red-500 hover:text-red-600" : "text-gray-400 hover:text-red-500"}
            data-testid={`button-bookmark-${question.id}`}
          >
            <i className={isBookmarked ? "fas fa-bookmark" : "far fa-bookmark"}></i>
          </Button>
        </div>
        
        <h4 className="font-semibold text-gray-900 mb-2" data-testid={`text-question-title-${question.id}`}>
          {question.title}
        </h4>
        
        <p className="text-gray-600 text-sm mb-4" data-testid={`text-question-content-${question.id}`}>
          {question.content}
        </p>
        
        <div className="mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleToggleAnswer}
            data-testid={`button-toggle-answer-${question.id}`}
          >
            <i className={`fas ${showAnswer ? 'fa-eye-slash' : 'fa-eye'} mr-1`}></i>
            {showAnswer ? 'Hide Answer' : 'Show Answer'}
          </Button>
        </div>
        
        {showAnswer && (
          <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-blue-500 mb-4" data-testid={`text-question-answer-${question.id}`}>
            <p className="text-gray-700 text-sm">{question.answer}</p>
          </div>
        )}
        
        <div className="flex justify-between items-center pt-3 border-t border-gray-100">
          <div className="flex space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleMarkCorrect}
              disabled={recordAttemptMutation.isPending}
              className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
              data-testid={`button-correct-${question.id}`}
            >
              <i className="fas fa-check mr-1"></i>Got it
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleMarkIncorrect}
              disabled={recordAttemptMutation.isPending}
              className="bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
              data-testid={`button-incorrect-${question.id}`}
            >
              <i className="fas fa-times mr-1"></i>Missed
            </Button>
          </div>
          <div className="flex items-center space-x-4 text-xs text-gray-500">
            <span data-testid={`text-attempt-count-${question.id}`}>
              Attempted {question.attemptCount} times
            </span>
            <span data-testid={`text-xp-reward-${question.id}`}>
              <i className="fas fa-star text-yellow-500 mr-1"></i>
              {question.xpReward} XP
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
