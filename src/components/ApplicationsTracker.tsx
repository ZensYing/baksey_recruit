import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { FileText, ExternalLink, Calendar } from "lucide-react";

interface Application {
  id: string;
  full_name: string;
  sex: string;
  status: string;
  applied_at: string;
  cv_url: string;
  portfolio_work: string;
  notes: string;
  rating: number | null;
  interview_date: string | null;
  positions: {
    title: string;
  };
}

interface ApplicationsTrackerProps {
  onUpdate: () => void;
}

const ApplicationsTracker = ({ onUpdate }: ApplicationsTrackerProps) => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    const { data, error } = await supabase
      .from("applications")
      .select(`
        *,
        positions (
          title
        )
      `)
      .order("applied_at", { ascending: false });

    if (error) {
      toast.error("Failed to load applications");
      return;
    }

    setApplications(data || []);
  };

  const handleUpdateStatus = async (id: string, status: "applied" | "interview" | "selected" | "hired" | "rejected") => {
    const { error } = await supabase
      .from("applications")
      .update({ status })
      .eq("id", id);

    if (error) {
      toast.error("Failed to update status");
      return;
    }

    toast.success("Status updated successfully");
    fetchApplications();
    onUpdate();
    if (selectedApp?.id === id) {
      setSelectedApp({ ...selectedApp, status });
    }
  };

  const handleUpdateNotes = async (id: string, notes: string) => {
    const { error } = await supabase
      .from("applications")
      .update({ notes })
      .eq("id", id);

    if (error) {
      toast.error("Failed to update notes");
      return;
    }

    toast.success("Notes updated successfully");
    fetchApplications();
  };

  const handleUpdateRating = async (id: string, rating: number) => {
    const { error } = await supabase
      .from("applications")
      .update({ rating })
      .eq("id", id);

    if (error) {
      toast.error("Failed to update rating");
      return;
    }

    toast.success("Rating updated successfully");
    fetchApplications();
  };

  const getStatusBadgeVariant = (status: string): "default" | "destructive" | "secondary" | "outline" => {
    switch (status) {
      case "applied":
        return "default";
      case "interview":
        return "secondary";
      case "selected":
        return "default";
      case "hired":
        return "default";
      case "rejected":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.positions.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search by name or position..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="applied">Applied</SelectItem>
            <SelectItem value="interview">Interview</SelectItem>
            <SelectItem value="selected">Selected</SelectItem>
            <SelectItem value="hired">Hired</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Applications ({filteredApplications.length})</CardTitle>
          <CardDescription>
            Manage and track all job applications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Applied Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredApplications.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell className="font-medium">{app.full_name}</TableCell>
                    <TableCell>{app.positions.title}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(app.status)}>
                        {app.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(app.applied_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedApp(app);
                            setDialogOpen(true);
                          }}
                        >
                          View Details
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedApp && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedApp.full_name}</DialogTitle>
                <DialogDescription>
                  Applied for {selectedApp.positions.title} on{" "}
                  {new Date(selectedApp.applied_at).toLocaleDateString()}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <Label>Sex</Label>
                  <p className="text-sm">{selectedApp.sex}</p>
                </div>

                <div>
                  <Label>Status</Label>
                  <Select
                    value={selectedApp.status}
                    onValueChange={(value) =>
                      handleUpdateStatus(selectedApp.id, value as "applied" | "interview" | "selected" | "hired" | "rejected")
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="applied">Applied</SelectItem>
                      <SelectItem value="interview">Interview</SelectItem>
                      <SelectItem value="selected">Selected</SelectItem>
                      <SelectItem value="hired">Hired</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Rating</Label>
                  <Select
                    value={selectedApp.rating?.toString() || ""}
                    onValueChange={(value) =>
                      handleUpdateRating(selectedApp.id, parseInt(value))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Rate candidate" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 - Poor</SelectItem>
                      <SelectItem value="2">2 - Fair</SelectItem>
                      <SelectItem value="3">3 - Good</SelectItem>
                      <SelectItem value="4">4 - Very Good</SelectItem>
                      <SelectItem value="5">5 - Excellent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {selectedApp.portfolio_work && (
                  <div>
                    <Label>Portfolio / Work</Label>
                    <p className="text-sm whitespace-pre-wrap">
                      {selectedApp.portfolio_work}
                    </p>
                  </div>
                )}

                <div>
                  <Label>CV</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(selectedApp.cv_url, "_blank")}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    View CV
                    <ExternalLink className="h-3 w-3 ml-2" />
                  </Button>
                </div>

                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={selectedApp.notes || ""}
                    onChange={(e) => {
                      setSelectedApp({ ...selectedApp, notes: e.target.value });
                    }}
                    onBlur={() =>
                      handleUpdateNotes(selectedApp.id, selectedApp.notes)
                    }
                    rows={4}
                    placeholder="Add notes about this candidate..."
                  />
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ApplicationsTracker;
