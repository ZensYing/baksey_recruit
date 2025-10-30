import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Edit, Trash2 } from "lucide-react";

interface Position {
  id: string;
  title: string;
  description: string;
  requirements: string;
  status: string;
  created_at: string;
}

interface PositionsManagerProps {
  onUpdate: () => void;
}

const PositionsManager = ({ onUpdate }: PositionsManagerProps) => {
  const [positions, setPositions] = useState<Position[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPosition, setEditingPosition] = useState<Position | null>(null);
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    requirements: string;
    status: "active" | "inactive";
  }>({
    title: "",
    description: "",
    requirements: "",
    status: "active",
  });

  useEffect(() => {
    fetchPositions();
  }, []);

  const fetchPositions = async () => {
    const { data, error } = await supabase
      .from("positions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load positions");
      return;
    }

    setPositions(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingPosition) {
      const { error } = await supabase
        .from("positions")
        .update(formData)
        .eq("id", editingPosition.id);

      if (error) {
        toast.error("Failed to update position");
        return;
      }

      toast.success("Position updated successfully");
    } else {
      const { error } = await supabase.from("positions").insert([formData]);

      if (error) {
        toast.error("Failed to create position");
        return;
      }

      toast.success("Position created successfully");
    }

    setDialogOpen(false);
    resetForm();
    fetchPositions();
    onUpdate();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this position?")) return;

    const { error } = await supabase.from("positions").delete().eq("id", id);

    if (error) {
      toast.error("Failed to delete position");
      return;
    }

    toast.success("Position deleted successfully");
    fetchPositions();
    onUpdate();
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      requirements: "",
      status: "active",
    });
    setEditingPosition(null);
  };

  const openEditDialog = (position: Position) => {
    setEditingPosition(position);
    setFormData({
      title: position.title,
      description: position.description || "",
      requirements: position.requirements || "",
      status: position.status as "active" | "inactive",
    });
    setDialogOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Position Management</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Position
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingPosition ? "Edit Position" : "Create New Position"}
              </DialogTitle>
              <DialogDescription>
                Fill in the details for the job position
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Position Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="requirements">Requirements</Label>
                <Textarea
                  id="requirements"
                  value={formData.requirements}
                  onChange={(e) =>
                    setFormData({ ...formData, requirements: e.target.value })
                  }
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) =>
                    setFormData({ ...formData, status: value as "active" | "inactive" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  {editingPosition ? "Update" : "Create"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {positions.map((position) => (
          <Card key={position.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>{position.title}</CardTitle>
                  <CardDescription>
                    Created: {new Date(position.created_at).toLocaleDateString()}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      position.status === "active" ? "default" : "secondary"
                    }
                  >
                    {position.status}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditDialog(position)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(position.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {position.description && (
                <div>
                  <h4 className="font-semibold text-sm mb-1">Description:</h4>
                  <p className="text-sm text-muted-foreground">
                    {position.description}
                  </p>
                </div>
              )}
              {position.requirements && (
                <div>
                  <h4 className="font-semibold text-sm mb-1">Requirements:</h4>
                  <p className="text-sm text-muted-foreground">
                    {position.requirements}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default PositionsManager;
