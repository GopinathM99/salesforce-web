import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertQuestionSchema, insertCodingChallengeSchema } from "@shared/schema";
import { z } from "zod";

const questionFormSchema = insertQuestionSchema.extend({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  answer: z.string().min(1, "Answer is required"),
});

const challengeFormSchema = insertCodingChallengeSchema.extend({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  problemStatement: z.string().min(1, "Problem statement is required"),
  solution: z.string().min(1, "Solution is required"),
  testCases: z.string().min(1, "Test cases are required"),
});

export default function Admin() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [isChallengeModalOpen, setIsChallengeModalOpen] = useState(false);
  const queryClient = useQueryClient();

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'admin')) {
      toast({
        title: "Unauthorized",
        description: "Admin access required. Redirecting...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  const { data: adminStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
    retry: false,
  });

  const { data: questions = [] } = useQuery({
    queryKey: ["/api/questions", "limit=20"],
    retry: false,
  });

  const { data: challenges = [] } = useQuery({
    queryKey: ["/api/challenges", "limit=20"],
    retry: false,
  });

  const questionForm = useForm<z.infer<typeof questionFormSchema>>({
    resolver: zodResolver(questionFormSchema),
    defaultValues: {
      title: "",
      content: "",
      answer: "",
      topic: "apex",
      difficulty: "medium",
      xpReward: 10,
    },
  });

  const challengeForm = useForm<z.infer<typeof challengeFormSchema>>({
    resolver: zodResolver(challengeFormSchema),
    defaultValues: {
      title: "",
      description: "",
      problemStatement: "",
      starterCode: "",
      solution: "",
      testCases: "[]",
      topic: "apex",
      difficulty: "medium",
      xpReward: 50,
      estimatedTime: 30,
    },
  });

  const createQuestionMutation = useMutation({
    mutationFn: async (data: z.infer<typeof questionFormSchema>) => {
      await apiRequest("POST", "/api/questions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setIsQuestionModalOpen(false);
      questionForm.reset();
      toast({
        title: "Success",
        description: "Question created successfully!",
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
        description: "Failed to create question",
        variant: "destructive",
      });
    },
  });

  const createChallengeMutation = useMutation({
    mutationFn: async (data: z.infer<typeof challengeFormSchema>) => {
      await apiRequest("POST", "/api/challenges", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setIsChallengeModalOpen(false);
      challengeForm.reset();
      toast({
        title: "Success",
        description: "Coding challenge created successfully!",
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
        description: "Failed to create challenge",
        variant: "destructive",
      });
    },
  });

  const deleteQuestionMutation = useMutation({
    mutationFn: async (questionId: string) => {
      await apiRequest("DELETE", `/api/questions/${questionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Success",
        description: "Question deleted successfully!",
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
        description: "Failed to delete question",
        variant: "destructive",
      });
    },
  });

  const onQuestionSubmit = (data: z.infer<typeof questionFormSchema>) => {
    createQuestionMutation.mutate(data);
  };

  const onChallengeSubmit = (data: z.infer<typeof challengeFormSchema>) => {
    createChallengeMutation.mutate(data);
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (confirm("Are you sure you want to delete this question?")) {
      deleteQuestionMutation.mutate(questionId);
    }
  };

  if (statsLoading || isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-page-title">
          Admin Panel
        </h1>
        <p className="text-gray-600">
          Manage questions, challenges, and monitor platform analytics.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                <i className="fas fa-users text-blue-600 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-total-users">
                  {adminStats?.totalUsers || 0}
                </p>
                <p className="text-gray-500 text-sm">Total Users</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                <i className="fas fa-question-circle text-green-600 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-total-questions">
                  {adminStats?.totalQuestions || 0}
                </p>
                <p className="text-gray-500 text-sm">Questions</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
                <i className="fas fa-code text-purple-600 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-total-challenges">
                  {adminStats?.totalChallenges || 0}
                </p>
                <p className="text-gray-500 text-sm">Challenges</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
                <i className="fas fa-chart-bar text-orange-600 text-xl"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900" data-testid="text-total-attempts">
                  {adminStats?.totalAttempts || 0}
                </p>
                <p className="text-gray-500 text-sm">Total Attempts</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content Management */}
      <Tabs defaultValue="questions" className="space-y-6">
        <TabsList>
          <TabsTrigger value="questions" data-testid="tab-questions">Questions</TabsTrigger>
          <TabsTrigger value="challenges" data-testid="tab-challenges">Challenges</TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="questions" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Question Management</h2>
            <Dialog open={isQuestionModalOpen} onOpenChange={setIsQuestionModalOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-question">
                  <i className="fas fa-plus mr-2"></i>Add Question
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Question</DialogTitle>
                </DialogHeader>
                <Form {...questionForm}>
                  <form onSubmit={questionForm.handleSubmit(onQuestionSubmit)} className="space-y-4">
                    <FormField
                      control={questionForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Question Title</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-question-title" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={questionForm.control}
                      name="content"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Question Content</FormLabel>
                          <FormControl>
                            <Textarea {...field} rows={3} data-testid="textarea-question-content" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={questionForm.control}
                      name="answer"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Answer</FormLabel>
                          <FormControl>
                            <Textarea {...field} rows={4} data-testid="textarea-question-answer" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid grid-cols-3 gap-4">
                      <FormField
                        control={questionForm.control}
                        name="topic"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Topic</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-question-topic">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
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
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={questionForm.control}
                        name="difficulty"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Difficulty</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-question-difficulty">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="easy">Easy</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="hard">Hard</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={questionForm.control}
                        name="xpReward"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>XP Reward</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                                data-testid="input-question-xp"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="flex justify-end space-x-2 pt-4">
                      <Button type="button" variant="outline" onClick={() => setIsQuestionModalOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createQuestionMutation.isPending} data-testid="button-submit-question">
                        {createQuestionMutation.isPending ? "Creating..." : "Create Question"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent>
              <div className="space-y-4">
                {questions.map((question: any) => (
                  <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center space-x-3">
                        <Badge variant="outline">{question.topic.toUpperCase()}</Badge>
                        <Badge variant="outline">{question.difficulty}</Badge>
                        <span className="text-sm text-gray-500">
                          {question.xpReward} XP • {question.attemptCount} attempts
                        </span>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteQuestion(question.id)}
                        disabled={deleteQuestionMutation.isPending}
                        data-testid={`button-delete-question-${question.id}`}
                      >
                        <i className="fas fa-trash text-sm"></i>
                      </Button>
                    </div>
                    <h3 className="font-medium text-gray-900 mb-1" data-testid={`text-question-title-${question.id}`}>
                      {question.title}
                    </h3>
                    <p className="text-gray-600 text-sm" data-testid={`text-question-content-${question.id}`}>
                      {question.content.substring(0, 200)}...
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="challenges" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Challenge Management</h2>
            <Dialog open={isChallengeModalOpen} onOpenChange={setIsChallengeModalOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-challenge">
                  <i className="fas fa-plus mr-2"></i>Add Challenge
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-screen overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add New Coding Challenge</DialogTitle>
                </DialogHeader>
                <Form {...challengeForm}>
                  <form onSubmit={challengeForm.handleSubmit(onChallengeSubmit)} className="space-y-4">
                    <FormField
                      control={challengeForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Challenge Title</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-challenge-title" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={challengeForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea {...field} rows={2} data-testid="textarea-challenge-description" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={challengeForm.control}
                      name="problemStatement"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Problem Statement</FormLabel>
                          <FormControl>
                            <Textarea {...field} rows={4} data-testid="textarea-challenge-problem" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={challengeForm.control}
                        name="starterCode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Starter Code (Optional)</FormLabel>
                            <FormControl>
                              <Textarea {...field} rows={6} className="font-mono text-sm" data-testid="textarea-starter-code" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={challengeForm.control}
                        name="solution"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Solution Code</FormLabel>
                            <FormControl>
                              <Textarea {...field} rows={6} className="font-mono text-sm" data-testid="textarea-solution-code" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={challengeForm.control}
                      name="testCases"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Test Cases (JSON format)</FormLabel>
                          <FormControl>
                            <Textarea {...field} rows={3} placeholder='[{"input": "...", "expected": "..."}]' data-testid="textarea-test-cases" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid grid-cols-4 gap-4">
                      <FormField
                        control={challengeForm.control}
                        name="topic"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Topic</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-challenge-topic">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="apex">Apex</SelectItem>
                                <SelectItem value="lwc">LWC</SelectItem>
                                <SelectItem value="triggers">Triggers</SelectItem>
                                <SelectItem value="soql">SOQL</SelectItem>
                                <SelectItem value="security">Security</SelectItem>
                                <SelectItem value="flows">Flows</SelectItem>
                                <SelectItem value="integration">Integration</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={challengeForm.control}
                        name="difficulty"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Difficulty</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-challenge-difficulty">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="easy">Easy</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="hard">Hard</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={challengeForm.control}
                        name="xpReward"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>XP Reward</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                                data-testid="input-challenge-xp"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={challengeForm.control}
                        name="estimatedTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Time (mins)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                                data-testid="input-challenge-time"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="flex justify-end space-x-2 pt-4">
                      <Button type="button" variant="outline" onClick={() => setIsChallengeModalOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createChallengeMutation.isPending} data-testid="button-submit-challenge">
                        {createChallengeMutation.isPending ? "Creating..." : "Create Challenge"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent>
              <div className="space-y-4">
                {challenges.map((challenge: any) => (
                  <div key={challenge.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center space-x-3">
                        <Badge variant="outline">{challenge.topic.toUpperCase()}</Badge>
                        <Badge variant="outline">{challenge.difficulty}</Badge>
                        <span className="text-sm text-gray-500">
                          {challenge.xpReward} XP • {challenge.estimatedTime} min • {challenge.attemptCount} attempts
                        </span>
                      </div>
                    </div>
                    <h3 className="font-medium text-gray-900 mb-1" data-testid={`text-challenge-title-${challenge.id}`}>
                      {challenge.title}
                    </h3>
                    <p className="text-gray-600 text-sm" data-testid={`text-challenge-description-${challenge.id}`}>
                      {challenge.description}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Content Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium">Most Attempted Questions</span>
                    <span className="text-sm text-gray-600">View Details</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium">Hardest Challenges</span>
                    <span className="text-sm text-gray-600">View Details</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium">User Engagement</span>
                    <span className="text-sm text-gray-600">View Details</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Platform Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Daily Active Users</span>
                    <span className="font-medium" data-testid="text-daily-active-users">42</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Avg. Session Duration</span>
                    <span className="font-medium" data-testid="text-avg-session">23 min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Content Completion Rate</span>
                    <span className="font-medium" data-testid="text-completion-rate">67%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">User Retention (7d)</span>
                    <span className="font-medium" data-testid="text-retention-rate">84%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
