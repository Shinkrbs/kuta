"use client";

import { Button } from "@/components/atoms/Button/Button";
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog/ConfirmDialog";
import { signOutAction } from "@/lib/domain/actions/auth/sign_out.action";
import { useConfirmDialog } from "@/lib/hooks/useConfirmDialog";

export function SignOutButton() {
  const { open, openDialog, closeDialog } = useConfirmDialog();

  return (
    <>
      <Button type="button" variant="primary" onClick={openDialog}>
        Sign out
      </Button>
      <ConfirmDialog
        open={open}
        title="Sign out of Kuta?"
        description="Your current session will end and you will need to sign in again to access private pages."
        confirmLabel="Sign out"
        onCancel={closeDialog}
        confirmAction={signOutAction}
      />
    </>
  );
}
