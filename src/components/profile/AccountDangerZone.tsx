"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DeleteAccountDialog } from "./DeleteAccountDialog";

export function AccountDangerZone() {
  const [showDialog, setShowDialog] = useState(false);

  return (
    <>
      <Card className="border-destructive">
        <CardHeader>
          <CardTitle>Delete Account</CardTitle>
          <CardDescription>
            Permanently delete your account and all associated data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Once you delete your account, there is no going back. Please be
            certain.
          </p>
          <Button variant="destructive" onClick={() => setShowDialog(true)}>
            Delete Account
          </Button>
        </CardContent>
      </Card>

      <DeleteAccountDialog open={showDialog} onOpenChange={setShowDialog} />
    </>
  );
}
