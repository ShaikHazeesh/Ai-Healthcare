import { LanguageSelector } from "@/components/settings/language-selector";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";

export default function SettingsPage() {
  return (
    <div className="space-y-8">
       <div>
        <h1 className="text-3xl font-headline">Settings</h1>
        <p className="text-muted-foreground">Manage your account and application preferences.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>This is how others will see you on the site.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" defaultValue="Alex Doe" />
            </div>
             <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" defaultValue="alex.doe@example.com" />
            </div>
            <Button>Update Profile</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>Preferences</CardTitle>
            <CardDescription>Customize your HealthAI experience.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
             <div className="space-y-2">
                <Label>Language</Label>
                <p className="text-sm text-muted-foreground">Choose the language for AI responses and interface text.</p>
                <LanguageSelector />
            </div>
            <Separator />
             <div className="space-y-2">
                <Label>Theme</Label>
                 <p className="text-sm text-muted-foreground">Choose the appearance of the application.</p>
                <ThemeToggle />
            </div>
            <Separator />
            <div className="space-y-2">
                <Label>Doctor Feedback Mode</Label>
                <p className="text-sm text-muted-foreground">Allow clinicians to review and provide feedback on AI interpretations. (Coming soon)</p>
                <Button variant="secondary" disabled>Enable Feedback Mode</Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
