import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AppHeader } from "@/components/app-header";
import { Plus, Trash2, Check, ArrowLeft, Edit2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { IdentityAnchor } from "@shared/schema";

export default function Identities() {
  const { toast } = useToast();
  const [newStatement, setNewStatement] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingStatement, setEditingStatement] = useState("");

  const { data: identities, isLoading } = useQuery<IdentityAnchor[]>({
    queryKey: ["/api/identities"],
  });

  const createMutation = useMutation({
    mutationFn: async (statement: string) => {
      const res = await apiRequest("POST", "/api/identity", { statement });
      return await res.json();
    },
    onSuccess: () => {
      setNewStatement("");
      queryClient.invalidateQueries({ queryKey: ["/api/identities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/identity"] });
      toast({ title: "Identity created!" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, statement }: { id: string; statement: string }) => {
      const res = await apiRequest("PATCH", `/api/identity/${id}`, { statement });
      return await res.json();
    },
    onSuccess: () => {
      setEditingId(null);
      setEditingStatement("");
      queryClient.invalidateQueries({ queryKey: ["/api/identities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/identity"] });
      toast({ title: "Identity updated!" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/identity/${id}`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/identities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/identity"] });
      toast({ title: "Identity deleted!" });
    },
  });

  const activateMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/identity/${id}/activate`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/identities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/identity"] });
      toast({ title: "Identity switched!" });
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <div className="max-w-3xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold font-display">Manage Identities</h1>
            <p className="text-muted-foreground">Create and manage your identity anchors</p>
          </div>
        </div>

        {/* Create New Identity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Create New Identity</CardTitle>
            <CardDescription>Add a new identity statement to become</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="I am someone who..."
              value={newStatement}
              onChange={(e) => setNewStatement(e.target.value)}
              data-testid="input-new-identity"
            />
            <Button
              onClick={() => newStatement && createMutation.mutate(newStatement)}
              disabled={!newStatement || createMutation.isPending}
              className="w-full"
              data-testid="button-create-identity"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Identity
            </Button>
          </CardContent>
        </Card>

        {/* Identities List */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold font-display">Your Identities</h2>

          {isLoading ? (
            <Card className="p-8 text-center text-muted-foreground">
              Loading identities...
            </Card>
          ) : identities && identities.length > 0 ? (
            <div className="space-y-3">
              {identities.map((identity) => (
                <Card
                  key={identity.id}
                  className="hover-elevate transition-all"
                >
                  <CardContent className="p-4 flex items-start justify-between gap-4">
                    {editingId === identity.id ? (
                      <div className="flex-1 space-y-2">
                        <Input
                          value={editingStatement}
                          onChange={(e) => setEditingStatement(e.target.value)}
                          data-testid={`input-edit-identity-${identity.id}`}
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => updateMutation.mutate({ id: identity.id, statement: editingStatement })}
                            disabled={!editingStatement || updateMutation.isPending}
                            data-testid="button-save-identity"
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingId(null)}
                            data-testid="button-cancel-edit"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex-1 space-y-2">
                          <p className="text-sm font-medium" data-testid={`text-identity-${identity.id}`}>
                            {identity.statement}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Created {new Date(identity.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          {identity.isActive && (
                            <Badge variant="default" data-testid={`badge-active-${identity.id}`}>
                              <Check className="w-3 h-3 mr-1" />
                              Active
                            </Badge>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingId(identity.id);
                              setEditingStatement(identity.statement);
                            }}
                            data-testid={`button-edit-${identity.id}`}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          {!identity.isActive && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => activateMutation.mutate(identity.id)}
                              disabled={activateMutation.isPending}
                              data-testid={`button-activate-${identity.id}`}
                            >
                              Activate
                            </Button>
                          )}
                          {identities.length > 1 && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => deleteMutation.mutate(identity.id)}
                              disabled={deleteMutation.isPending || identity.isActive}
                              data-testid={`button-delete-${identity.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center text-muted-foreground">
              No identities yet. Create one to get started!
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
