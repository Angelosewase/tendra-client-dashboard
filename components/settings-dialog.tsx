"use client";

import * as React from "react";
import {
  Settings2,
  User,
  LifeBuoy,
  MessageSquare,
  Edit2,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { useTheme } from "next-themes";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuthContext } from "@/contexts/auth-context";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTab?: "settings" | "profile" | "support" | "feedback";
}

// Helper function to get initials from name
function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function SettingsDialog({
  open,
  onOpenChange,
  initialTab = "settings",
}: SettingsDialogProps) {
  const [activeTab, setActiveTab] = React.useState(initialTab);
  const { user } = useAuthContext();
  const [isEditing, setIsEditing] = React.useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // Fetch user profile from Convex
  const profile = useQuery(
    api.userProfile.getUserProfile,
    user?.id ? { userId: user.id } : "skip"
  );

  React.useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setIsEditing(false);
    }
  }, [open, initialTab]);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className=" h-[80vh] p-0 flex flex-col  min-w-4xl">
        <DialogHeader className="px-6 pt-6 pb-4 border-b ">
          <DialogTitle className="text-2xl font-semibold">Settings</DialogTitle>
        </DialogHeader>
        <div className="flex flex-1 overflow-hidden -mt-4">
          {/* Sidebar Navigation */}
          <div className="w-48 border-r bg-muted/30 p-4">
            <nav className="space-y-1">
              <button
                onClick={() => setActiveTab("settings")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === "settings"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Settings2 className="w-4 h-4" />
                Settings
              </button>
              <button
                onClick={() => setActiveTab("profile")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === "profile"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <User className="w-4 h-4" />
                Profile
              </button>
              <button
                onClick={() => setActiveTab("support")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === "support"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <LifeBuoy className="w-4 h-4" />
                Support
              </button>
              <button
                onClick={() => setActiveTab("feedback")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === "feedback"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                Feedback
              </button>
            </nav>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === "settings" && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold">Settings</h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium mb-3">Appearance</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Choose how Tendra looks to you.
                    </p>
                    {mounted ? (
                      <div className="grid grid-cols-3 gap-3">
                        <button
                          onClick={() => setTheme("light")}
                          className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                            theme === "light"
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          }`}
                        >
                          <Sun
                            className={`w-5 h-5 ${
                              theme === "light"
                                ? "text-primary"
                                : "text-muted-foreground"
                            }`}
                          />
                          <span
                            className={`text-sm font-medium ${
                              theme === "light"
                                ? "text-primary"
                                : "text-foreground"
                            }`}
                          >
                            Light
                          </span>
                        </button>
                        <button
                          onClick={() => setTheme("dark")}
                          className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                            theme === "dark"
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          }`}
                        >
                          <Moon
                            className={`w-5 h-5 ${
                              theme === "dark"
                                ? "text-primary"
                                : "text-muted-foreground"
                            }`}
                          />
                          <span
                            className={`text-sm font-medium ${
                              theme === "dark"
                                ? "text-primary"
                                : "text-foreground"
                            }`}
                          >
                            Dark
                          </span>
                        </button>
                        <button
                          onClick={() => setTheme("system")}
                          className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                            theme === "system"
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          }`}
                        >
                          <Monitor
                            className={`w-5 h-5 ${
                              theme === "system"
                                ? "text-primary"
                                : "text-muted-foreground"
                            }`}
                          />
                          <span
                            className={`text-sm font-medium ${
                              theme === "system"
                                ? "text-primary"
                                : "text-foreground"
                            }`}
                          >
                            System
                          </span>
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-3">
                        <div className="flex flex-col items-center gap-2 p-4 rounded-lg border-2 border-border">
                          <div className="w-5 h-5 bg-muted animate-pulse rounded" />
                          <div className="w-12 h-4 bg-muted animate-pulse rounded" />
                        </div>
                        <div className="flex flex-col items-center gap-2 p-4 rounded-lg border-2 border-border">
                          <div className="w-5 h-5 bg-muted animate-pulse rounded" />
                          <div className="w-12 h-4 bg-muted animate-pulse rounded" />
                        </div>
                        <div className="flex flex-col items-center gap-2 p-4 rounded-lg border-2 border-border">
                          <div className="w-5 h-5 bg-muted animate-pulse rounded" />
                          <div className="w-12 h-4 bg-muted animate-pulse rounded" />
                        </div>
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-medium mb-2">Notifications</h3>
                    <p className="text-sm text-muted-foreground">
                      Manage your notification preferences.
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium mb-2">Privacy</h3>
                    <p className="text-sm text-muted-foreground">
                      Control your privacy settings.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "profile" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold">Profile</h2>
                  {!isEditing && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditing(true)}
                    >
                      <Edit2 className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  )}
                </div>

                {!isEditing ? (
                  // Display Mode
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-20 w-20">
                        <AvatarImage
                          src={profile?.avatar}
                          alt={profile?.firstName || user?.firstName || ""}
                        />
                        <AvatarFallback>
                          {getInitials(
                            profile?.firstName && profile?.lastName
                              ? `${profile.firstName} ${profile.lastName}`
                              : user?.firstName && user?.lastName
                              ? `${user.firstName} ${user.lastName}`
                              : user?.email || "U"
                          )}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="text-lg font-semibold">
                          {profile?.firstName && profile?.lastName
                            ? `${profile.firstName} ${profile.lastName}`
                            : user?.firstName && user?.lastName
                            ? `${user.firstName} ${user.lastName}`
                            : "User"}
                        </h3>
                        <p className="text-muted-foreground">
                          {profile?.email || user?.email || ""}
                        </p>
                        {profile?.jobTitle && (
                          <p className="text-sm text-muted-foreground">
                            {profile.jobTitle}
                            {profile.company && ` at ${profile.company}`}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label className="text-muted-foreground">
                          First Name
                        </Label>
                        <p className="mt-1 text-sm">
                          {profile?.firstName || user?.firstName || "—"}
                        </p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">
                          Last Name
                        </Label>
                        <p className="mt-1 text-sm">
                          {profile?.lastName || user?.lastName || "—"}
                        </p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Email</Label>
                        <p className="mt-1 text-sm">
                          {profile?.email || user?.email || "—"}
                        </p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">
                          Phone Number
                        </Label>
                        <p className="mt-1 text-sm">
                          {profile?.phoneNumber || "—"}
                        </p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Company</Label>
                        <p className="mt-1 text-sm">
                          {profile?.company || "—"}
                        </p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">
                          Job Title
                        </Label>
                        <p className="mt-1 text-sm">
                          {profile?.jobTitle || "—"}
                        </p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">
                          Location
                        </Label>
                        <p className="mt-1 text-sm">
                          {profile?.location || "—"}
                        </p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Website</Label>
                        <p className="mt-1 text-sm">
                          {profile?.website ? (
                            <a
                              href={profile.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline"
                            >
                              {profile.website}
                            </a>
                          ) : (
                            "—"
                          )}
                        </p>
                      </div>
                      {profile?.bio && (
                        <div className="md:col-span-2">
                          <Label className="text-muted-foreground">Bio</Label>
                          <p className="mt-1 text-sm whitespace-pre-wrap">
                            {profile.bio}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  // Edit Mode (UI only, not integrated)
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-20 w-20">
                        <AvatarImage
                          src={profile?.avatar}
                          alt={profile?.firstName || user?.firstName || ""}
                        />
                        <AvatarFallback>
                          {getInitials(
                            profile?.firstName && profile?.lastName
                              ? `${profile.firstName} ${profile.lastName}`
                              : user?.firstName && user?.lastName
                              ? `${user.firstName} ${user.lastName}`
                              : user?.email || "U"
                          )}
                        </AvatarFallback>
                      </Avatar>
                      <Button variant="outline" size="sm">
                        Change Photo
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name</Label>
                        <Input
                          id="firstName"
                          defaultValue={
                            profile?.firstName || user?.firstName || ""
                          }
                          placeholder="Enter first name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input
                          id="lastName"
                          defaultValue={
                            profile?.lastName || user?.lastName || ""
                          }
                          placeholder="Enter last name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          defaultValue={profile?.email || user?.email || ""}
                          placeholder="Enter email"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          defaultValue={profile?.phoneNumber || ""}
                          placeholder="Enter phone number"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="company">Company</Label>
                        <Input
                          id="company"
                          defaultValue={profile?.company || ""}
                          placeholder="Enter company name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="jobTitle">Job Title</Label>
                        <Input
                          id="jobTitle"
                          defaultValue={profile?.jobTitle || ""}
                          placeholder="Enter job title"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <Input
                          id="location"
                          defaultValue={profile?.location || ""}
                          placeholder="Enter location"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="website">Website</Label>
                        <Input
                          id="website"
                          type="url"
                          defaultValue={profile?.website || ""}
                          placeholder="https://example.com"
                        />
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <Label htmlFor="bio">Bio</Label>
                        <Textarea
                          id="bio"
                          defaultValue={profile?.bio || ""}
                          placeholder="Tell us about yourself"
                          rows={4}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                      <Button
                        variant="outline"
                        onClick={() => setIsEditing(false)}
                      >
                        Cancel
                      </Button>
                      <Button onClick={() => setIsEditing(false)}>
                        Save Changes
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "support" && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold">Support</h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium mb-2">Help Center</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Browse our help articles and documentation.
                    </p>
                    <Button variant="outline">Visit Help Center</Button>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium mb-2">
                      Contact Support
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Get in touch with our support team for assistance.
                    </p>
                    <Button variant="outline">Contact Support</Button>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium mb-2">System Status</h3>
                    <p className="text-sm text-muted-foreground">
                      Check the current status of our services.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "feedback" && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold">Feedback</h2>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="feedbackType">Type of Feedback</Label>
                    <Select>
                      <SelectTrigger
                        id="feedbackType"
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      />
                      <SelectContent>
                        <SelectItem value="bug">Bug Report</SelectItem>
                        <SelectItem value="feature">Feature Request</SelectItem>
                        <SelectItem value="improvement">
                          Improvement Suggestion
                        </SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="feedbackMessage">Your Feedback</Label>
                    <Textarea
                      id="feedbackMessage"
                      placeholder="Please share your thoughts, suggestions, or report any issues..."
                      rows={6}
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button>Submit Feedback</Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
