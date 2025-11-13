"use client"

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/dashboard-layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CURRENCIES } from "@/lib/currencies";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

export default function SettingsPage() {
  const router = useRouter();
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [settings, setSettings] = useState({
    firstName: "",
    lastName: "",
    email: "",
    defaultCurrency: "USD",
    monthlyBudget: 0,
    riskTolerance: "moderate",
    replicateApiKey: "",
  });
  const [profileDraft, setProfileDraft] = useState({
    firstName: "",
    lastName: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    const name = localStorage.getItem("userName");

    if (!token) {
      router.push("/login");
      return;
    }

    setUserName(name || "User");
    fetchSettings();
    // eslint-disable-next-line
  }, [router]);

  const fetchSettings = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/auth/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        console.error("Settings API error:", response.status);
        toast.error("Failed to load settings");
        return;
      }

      const data = await response.json();
      // API sends { status, message, data }, not { success, data }
      if (data.status && data.data) {
        setSettings({
          firstName: data.data.name?.firstName || "",
          lastName: data.data.name?.lastName || "",
          email: data.data.email || "",
          defaultCurrency: data.data.currency || "USD",
          monthlyBudget: data.data.monthlyBudget || 0,
          riskTolerance: data.data.riskTolerance || "moderate",
          replicateApiKey: "",
        });
        setProfileDraft({
          firstName: data.data.name?.firstName || "",
          lastName: data.data.name?.lastName || "",
        });
      } else {
        console.error("Invalid settings response:", data);
        toast.error("Invalid settings data");
      }
    } catch (error) {
      console.error("Failed to fetch settings:", error);
      toast.error("Error loading settings");
    }
  };

  // Handles updating only the first and last name
  const handleProfileNameSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const payload = {
        firstName: profileDraft.firstName,
        lastName: profileDraft.lastName,
        email: settings.email, // Email is not changed, just sent, backend will ignore
        currency: settings.defaultCurrency,
        monthlyBudget: settings.monthlyBudget,
        riskTolerance: settings.riskTolerance,
        replicateApiKey: settings.replicateApiKey,
      };

      const response = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success("Profile updated successfully!");
        setEditingProfile(false);
        await fetchSettings();
      } else {
        toast.error("Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  // When updating other settings, send all settings data
  const handleUpdateSettings = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const payload = {
        firstName: settings.firstName,
        lastName: settings.lastName,
        email: settings.email,
        currency: settings.defaultCurrency,
        monthlyBudget: settings.monthlyBudget,
        riskTolerance: settings.riskTolerance,
        replicateApiKey: settings.replicateApiKey,
      };

      const response = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success("Settings updated successfully!");
        await fetchSettings();
      } else {
        toast.error("Failed to update settings");
      }
    } catch (error) {
      console.error("Error updating settings:", error);
      toast.error("Failed to update settings");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    router.push("/login");
  };

  return (
    <DashboardLayout userName={userName}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage your account and preferences
          </p>
        </div>

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="financial">Financial</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>
                  View and edit your account details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Editable name fields */}
                <div>
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={editingProfile ? profileDraft.firstName : settings.firstName}
                    disabled={!editingProfile}
                    className="mt-1"
                    onChange={
                      editingProfile
                        ? (e) =>
                            setProfileDraft((prev) => ({
                              ...prev,
                              firstName: e.target.value,
                            }))
                        : undefined
                    }
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Your first name
                  </p>
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={editingProfile ? profileDraft.lastName : settings.lastName}
                    disabled={!editingProfile}
                    className="mt-1"
                    onChange={
                      editingProfile
                        ? (e) =>
                            setProfileDraft((prev) => ({
                              ...prev,
                              lastName: e.target.value,
                            }))
                        : undefined
                    }
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Your last name
                  </p>
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={settings.email}
                    disabled
                    className="mt-1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Your email address
                  </p>
                </div>
                <Separator />
                <div className="flex flex-row gap-2">
                  {editingProfile ? (
                    <>
                      <Button
                        onClick={handleProfileNameSave}
                        disabled={loading}
                      >
                        {loading ? "Saving..." : "Save"}
                      </Button>
                      <Button
                        variant="outline"
                        type="button"
                        onClick={() => {
                          setEditingProfile(false);
                          setProfileDraft({
                            firstName: settings.firstName,
                            lastName: settings.lastName,
                          });
                        }}
                        disabled={loading}
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="outline"
                      onClick={() => setEditingProfile(true)}
                    >
                      Update Name
                    </Button>
                  )}

                  <Button variant="destructive" onClick={handleLogout}>
                    Logout
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Financial Tab */}
          <TabsContent value="financial" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Financial Preferences</CardTitle>
                <CardDescription>
                  Configure your financial settings and goals
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="currency">Default Currency</Label>
                  <Select
                    value={settings.defaultCurrency}
                    onValueChange={(val) =>
                      setSettings({ ...settings, defaultCurrency: val })
                    }
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((curr) => (
                        <SelectItem key={curr.code} value={curr.code}>
                          {curr.code} - {curr.name} ({curr.symbol})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    This will be your default currency for new transactions
                  </p>
                </div>

                <Separator />

                <div>
                  <Label htmlFor="budget">Monthly Budget</Label>
                  <Input
                    id="budget"
                    type="number"
                    min="0"
                    step="0.01"
                    value={settings.monthlyBudget}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        monthlyBudget: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="mt-1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Set your monthly spending budget for tracking
                  </p>
                </div>

                <Separator />

                <div>
                  <Label htmlFor="risk">Investment Risk Tolerance</Label>
                  <Select
                    value={settings.riskTolerance}
                    onValueChange={(val) =>
                      setSettings({ ...settings, riskTolerance: val })
                    }
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="conservative">
                        Conservative - Low risk, stable returns
                      </SelectItem>
                      <SelectItem value="moderate">
                        Moderate - Balanced risk and returns
                      </SelectItem>
                      <SelectItem value="aggressive">
                        Aggressive - High risk, high potential returns
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    Used for personalized investment recommendations
                  </p>
                </div>

                <div className="pt-4">
                  <Button onClick={handleUpdateSettings} disabled={loading}>
                    {loading ? "Saving..." : "Save Financial Settings"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Advanced Tab */}
          <TabsContent value="advanced" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>AI Configuration</CardTitle>
                <CardDescription>
                  Configure AI-powered insights (optional)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="apikey">Replicate API Key</Label>
                  <Input
                    id="apikey"
                    type="password"
                    value={settings.replicateApiKey}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        replicateApiKey: e.target.value,
                      })
                    }
                    placeholder="Enter your Replicate API key"
                    className="mt-1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Optional: Add your own API key for AI-powered financial insights
                  </p>
                </div>
                <div className="pt-2">
                  <Button onClick={handleUpdateSettings} disabled={loading}>
                    {loading ? "Saving..." : "Save API Key"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Data Management</CardTitle>
                <CardDescription>
                  Export or manage your financial data
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h4 className="text-sm font-medium mb-2">Export Data</h4>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled>
                      Export CSV
                    </Button>
                    <Button variant="outline" size="sm" disabled>
                      Export PDF Report
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Download your transaction history and financial reports (Coming soon)
                  </p>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-2 text-red-600 dark:text-red-400">
                    Danger Zone
                  </h4>
                  <Button variant="destructive" size="sm" disabled>
                    Delete Account
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    Permanently delete your account and all data (Contact support)
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
