import { getUserProfileAction } from "@/actions/profile";
import { AuthenticatedLayout } from "@/components/layout/AuthenticatedLayout";
import { AccountDangerZone } from "@/components/profile/AccountDangerZone";
import { EmailUpdateForm } from "@/components/profile/EmailUpdateForm";
import { PasswordUpdateForm } from "@/components/profile/PasswordUpdateForm";
import { ProfileEditForm } from "@/components/profile/ProfileEditForm";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { Separator } from "@/components/ui/separator";

export default async function ProfilePage() {
  const user = await getUserProfileAction();

  return (
    <AuthenticatedLayout>
      <div className="max-w-4xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Profile Settings</h1>
          <p className="text-muted-foreground">
            Manage your account settings and preferences
          </p>
        </div>

        <Separator />

        <ProfileHeader user={user} />

        <Separator />

        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold mb-4">
              Personal Information
            </h2>
            <ProfileEditForm user={user} />
          </div>

          <Separator />

          <div>
            <h2 className="text-2xl font-semibold mb-4">Email Address</h2>
            <EmailUpdateForm user={user} />
          </div>

          <Separator />

          <div>
            <h2 className="text-2xl font-semibold mb-4">Password</h2>
            <PasswordUpdateForm />
          </div>

          <Separator />

          <div>
            <h2 className="text-2xl font-semibold mb-4 text-destructive">
              Danger Zone
            </h2>
            <AccountDangerZone />
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
