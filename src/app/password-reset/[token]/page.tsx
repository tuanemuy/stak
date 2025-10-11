import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PasswordResetExecuteForm } from "@/components/user/PasswordResetExecuteForm";

type PageProps = {
  params: Promise<{
    token: string;
  }>;
};

export default async function PasswordResetExecutePage({ params }: PageProps) {
  const { token } = await params;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-md px-4">
        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold">
              Set new password
            </CardTitle>
            <CardDescription>Enter your new password below</CardDescription>
          </CardHeader>
          <CardContent>
            <PasswordResetExecuteForm token={token} />
            <div className="mt-4 text-center text-sm">
              <Link
                href="/login"
                className="text-muted-foreground hover:text-primary hover:underline"
              >
                Back to login
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
