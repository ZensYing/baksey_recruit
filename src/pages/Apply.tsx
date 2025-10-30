import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Briefcase, Upload } from "lucide-react";

interface Position {
  id: string;
  title: string;
  description: string;
}

const Apply = () => {
  const navigate = useNavigate();
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    sex: "",
    position_id: "",
    portfolio_work: "",
  });
  const [cvFile, setCvFile] = useState<File | null>(null);

  useEffect(() => {
    fetchPositions();
  }, []);

  const fetchPositions = async () => {
    const { data, error } = await supabase
      .from("positions")
      .select("id, title, description")
      .eq("status", "active")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load positions");
      return;
    }

    setPositions(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!cvFile) {
      toast.error("Please upload your CV");
      return;
    }

    if (!formData.full_name || !formData.sex || !formData.position_id) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      // Upload CV
      const cvFileName = `${Date.now()}-${cvFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from("cvs")
        .upload(cvFileName, cvFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("cvs")
        .getPublicUrl(cvFileName);

      // Submit application
      const { error: insertError } = await supabase
        .from("applications")
        .insert({
          ...formData,
          cv_url: publicUrl,
        });

      if (insertError) throw insertError;

      toast.success("Application submitted successfully!");
      
      // Reset form
      setFormData({
        full_name: "",
        sex: "",
        position_id: "",
        portfolio_work: "",
      });
      setCvFile(null);
    } catch (error: any) {
      toast.error(error.message || "Failed to submit application");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary/30">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Briefcase className="h-10 w-10 text-primary" />
            <h1 className="text-4xl font-bold">Career Opportunities</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Join our team and build your future with us
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Job Application Form</CardTitle>
              <CardDescription>
                Fill in your details below to apply for a position
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="full_name">Full Name (ឈ្មោះពេញ) *</Label>
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    onChange={(e) =>
                      setFormData({ ...formData, full_name: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sex">Sex *</Label>
                  <Select
                    value={formData.sex}
                    onValueChange={(value) =>
                      setFormData({ ...formData, sex: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select sex" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="position">Position *</Label>
                  <Select
                    value={formData.position_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, position_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select position" />
                    </SelectTrigger>
                    <SelectContent>
                      {positions.map((position) => (
                        <SelectItem key={position.id} value={position.id}>
                          {position.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="portfolio_work">
                    Your Work (ស្នាដៃដែរអ្នកមាន)
                  </Label>
                  <Textarea
                    id="portfolio_work"
                    placeholder="Paste link to your project or describe your work..."
                    value={formData.portfolio_work}
                    onChange={(e) =>
                      setFormData({ ...formData, portfolio_work: e.target.value })
                    }
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cv">Upload CV (PDF) *</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="cv"
                      type="file"
                      accept=".pdf"
                      onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                      required
                    />
                    {cvFile && (
                      <span className="text-sm text-muted-foreground">
                        {cvFile.name}
                      </span>
                    )}
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Submitting..." : "Submit Application"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="mt-4 text-center">
            <Button variant="ghost" onClick={() => navigate("/")}>
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Apply;
