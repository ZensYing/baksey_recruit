import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Users, FileSearch, Calendar, Target, TrendingUp } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Users,
      title: "Application Collection",
      description: "All job applications stored in one centralized system with source tracking",
    },
    {
      icon: FileSearch,
      title: "Resume Screening",
      description: "Automatically filter and rank candidates based on skills and experience",
    },
    {
      icon: Calendar,
      title: "Interview Management",
      description: "Schedule interviews, send reminders, and collect team feedback",
    },
    {
      icon: Target,
      title: "Evaluation & Selection",
      description: "Rate candidates and maintain comprehensive interview notes",
    },
    {
      icon: TrendingUp,
      title: "Applicant Tracking",
      description: "Track each candidate through the hiring pipeline in real-time",
    },
    {
      icon: Briefcase,
      title: "Hiring & Onboarding",
      description: "Seamlessly transition selected candidates to employee onboarding",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary/30 to-background">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Briefcase className="h-16 w-16 text-primary" />
            <h1 className="text-5xl font-bold">HR Recruitment Management</h1>
          </div>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Streamline your hiring process from application to onboarding with our comprehensive recruitment management system
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button size="lg" onClick={() => navigate("/apply")}>
              Apply for a Position
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/auth")}>
              HR Dashboard Login
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="transition-all hover:shadow-lg">
                <CardHeader>
                  <Icon className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Stats Section */}
        <Card className="bg-primary text-primary-foreground">
          <CardHeader>
            <CardTitle className="text-center text-2xl">
              Why Choose Our System?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div>
                <div className="text-4xl font-bold mb-2">100%</div>
                <div className="text-sm opacity-90">Centralized Applications</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">Fast</div>
                <div className="text-sm opacity-90">Candidate Screening</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">Smart</div>
                <div className="text-sm opacity-90">Data-Driven Decisions</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Index;
