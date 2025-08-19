import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-primary">
                <i className="fas fa-cloud text-blue-500 mr-2"></i>
                SF Interview Prep
              </h1>
            </div>
            <Button onClick={handleLogin} data-testid="button-login">
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Master Your <span className="text-primary">Salesforce</span> Interview
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Comprehensive interview preparation platform with Q&A practice, coding challenges, 
            and progress tracking to help you land your dream Salesforce job.
          </p>
          <Button size="lg" onClick={handleLogin} className="text-lg px-8 py-4" data-testid="button-hero-login">
            Start Learning Now
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
          <Card>
            <CardHeader>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-question-circle text-blue-600 text-xl"></i>
              </div>
              <CardTitle>Q&A Practice</CardTitle>
              <CardDescription>
                Extensive collection of Salesforce interview questions categorized by topic and difficulty
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Apex, LWC, SOQL, Triggers</li>
                <li>• Easy to Hard difficulty levels</li>
                <li>• Detailed explanations</li>
                <li>• Bookmark favorites</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-code text-purple-600 text-xl"></i>
              </div>
              <CardTitle>Coding Challenges</CardTitle>
              <CardDescription>
                Real-world coding problems with integrated code editor and automated testing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Interactive code editor</li>
                <li>• Automated test cases</li>
                <li>• Multiple programming languages</li>
                <li>• Performance metrics</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-chart-line text-green-600 text-xl"></i>
              </div>
              <CardTitle>Progress Tracking</CardTitle>
              <CardDescription>
                Comprehensive analytics and gamification to track your learning journey
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• XP points and achievements</li>
                <li>• Study streaks</li>
                <li>• Performance analytics</li>
                <li>• Leaderboards</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <div className="bg-white rounded-xl shadow-lg p-8 mt-20 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to Ace Your Salesforce Interview?
          </h2>
          <p className="text-gray-600 mb-6">
            Join thousands of professionals who have successfully prepared with our platform
          </p>
          <Button size="lg" onClick={handleLogin} data-testid="button-cta-login">
            Get Started for Free
          </Button>
        </div>
      </div>
    </div>
  );
}
