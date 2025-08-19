import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProgressData {
  topic: string;
  questionsCompleted: number;
  totalQuestions: number;
  accuracy: number;
}

interface ProgressChartProps {
  progressData: ProgressData[];
}

export default function ProgressChart({ progressData }: ProgressChartProps) {
  const getTopicColor = (topic: string) => {
    switch (topic.toLowerCase()) {
      case "apex": return "bg-blue-500";
      case "lwc": return "bg-purple-500";
      case "soql": return "bg-green-500";
      case "triggers": return "bg-orange-500";
      case "security": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  const getTopicIconColor = (topic: string) => {
    switch (topic.toLowerCase()) {
      case "apex": return "text-blue-600";
      case "lwc": return "text-purple-600";
      case "soql": return "text-green-600";
      case "triggers": return "text-orange-600";
      case "security": return "text-red-600";
      default: return "text-gray-600";
    }
  };

  const getTopicIcon = (topic: string) => {
    switch (topic.toLowerCase()) {
      case "apex": return "fas fa-code";
      case "lwc": return "fas fa-cube";
      case "soql": return "fas fa-database";
      case "triggers": return "fas fa-bolt";
      case "security": return "fas fa-shield-alt";
      default: return "fas fa-book";
    }
  };

  if (!progressData || progressData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <i className="fas fa-chart-line text-blue-600 mr-2"></i>
            Progress by Topic
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <i className="fas fa-chart-line text-gray-400 text-4xl mb-4"></i>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Progress Data</h3>
            <p className="text-gray-600">
              Start practicing questions to see your progress by topic.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <i className="fas fa-chart-line text-blue-600 mr-2"></i>
          Progress by Topic
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {progressData.map((topic) => {
            const completionRate = topic.totalQuestions > 0 
              ? Math.round((topic.questionsCompleted / topic.totalQuestions) * 100)
              : 0;

            return (
              <div key={topic.topic} className="space-y-2" data-testid={`progress-topic-${topic.topic.toLowerCase()}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <i className={`${getTopicIcon(topic.topic)} ${getTopicIconColor(topic.topic)}`}></i>
                    <span className="font-medium text-gray-900">{topic.topic}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-medium text-gray-900">
                      {topic.questionsCompleted}/{topic.totalQuestions}
                    </span>
                    <span className="text-xs text-gray-500 ml-2">
                      ({completionRate}%)
                    </span>
                  </div>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${getTopicColor(topic.topic)}`}
                    style={{ width: `${completionRate}%` }}
                  ></div>
                </div>
                
                {topic.accuracy > 0 && (
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Accuracy: {Math.round(topic.accuracy)}%</span>
                    <span>
                      {topic.accuracy >= 80 ? (
                        <i className="fas fa-check-circle text-green-500"></i>
                      ) : topic.accuracy >= 60 ? (
                        <i className="fas fa-exclamation-circle text-yellow-500"></i>
                      ) : (
                        <i className="fas fa-times-circle text-red-500"></i>
                      )}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-blue-600">
                {progressData.reduce((sum, topic) => sum + topic.questionsCompleted, 0)}
              </p>
              <p className="text-xs text-gray-500">Total Completed</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">
                {progressData.length > 0 
                  ? Math.round(progressData.reduce((sum, topic) => sum + topic.accuracy, 0) / progressData.length)
                  : 0}%
              </p>
              <p className="text-xs text-gray-500">Avg Accuracy</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-600">
                {progressData.filter(topic => topic.questionsCompleted > 0).length}
              </p>
              <p className="text-xs text-gray-500">Topics Started</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}