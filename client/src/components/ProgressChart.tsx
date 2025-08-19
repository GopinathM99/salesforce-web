import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface ProgressData {
  topic: string;
  questionsCompleted: number;
  challengesCompleted: number;
  totalXP: number;
  accuracyRate: number;
}

interface ProgressChartProps {
  progressData: ProgressData[];
}

export default function ProgressChart({ progressData }: ProgressChartProps) {
  const getTopicProgress = (topic: string) => {
    const data = progressData.find(p => p.topic === topic);
    return {
      questionsCompleted: data?.questionsCompleted || 0,
      challengesCompleted: data?.challengesCompleted || 0,
      accuracyRate: data?.accuracyRate || 0,
      totalXP: data?.totalXP || 0,
    };
  };

  const topics = [
    { name: 'Apex', color: 'blue' },
    { name: 'LWC', color: 'green' },
    { name: 'SOQL', color: 'purple' },
    { name: 'Security', color: 'red' },
  ];

  const getProgressColor = (topic: string) => {
    switch (topic.toLowerCase()) {
      case 'apex':
        return 'bg-blue-600';
      case 'lwc':
        return 'bg-green-600';
      case 'soql':
        return 'bg-purple-600';
      case 'security':
        return 'bg-red-600';
      default:
        return 'bg-gray-600';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <i className="fas fa-chart-line text-green-500 mr-2"></i>
          Topic Progress
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {topics.map((topic) => {
            const progress = getTopicProgress(topic.name.toLowerCase());
            const totalProgress = Math.min(
              ((progress.questionsCompleted * 10 + progress.challengesCompleted * 20) / 100) * 100,
              100
            );

            return (
              <div key={topic.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600" data-testid={`text-topic-${topic.name.toLowerCase()}`}>
                    {topic.name}
                  </span>
                  <span className="font-medium" data-testid={`text-progress-${topic.name.toLowerCase()}`}>
                    {Math.round(totalProgress)}%
                  </span>
                </div>
                <Progress 
                  value={totalProgress} 
                  className="h-2"
                  data-testid={`progress-${topic.name.toLowerCase()}`}
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span data-testid={`text-questions-${topic.name.toLowerCase()}`}>
                    {progress.questionsCompleted} questions
                  </span>
                  <span data-testid={`text-accuracy-${topic.name.toLowerCase()}`}>
                    {progress.accuracyRate}% accuracy
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
