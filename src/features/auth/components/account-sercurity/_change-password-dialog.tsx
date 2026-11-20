'use client';

import { forwardRef, useImperativeHandle, useState } from 'react';

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/ui/dialog';
import { Label } from '@/ui/label/label';
import Input from '@/ui/input';
import Button from '@/ui/button';
import { changePasswordSchema } from '@/features/auth/modules/change-password';
import { useUpdateUserPassword } from '@/features/auth/hooks/useAuthQueries.client';

export type ChangePasswordDialogRef = {
  open: () => void;
  close: () => void;
};

const ChangePasswordDialog = forwardRef<ChangePasswordDialogRef>((_, ref) => {
  const [isOpen, setIsOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof changePasswordSchema>>({
    resolver: zodResolver(changePasswordSchema),
  });

  const [isSuccess, setIsSuccess] = useState(false);
  const {
    mutate: updateUserPassword,
    isPending,
    error: updateError,
  } = useUpdateUserPassword();

  useImperativeHandle(ref, () => ({
    open: () => {
      setIsSuccess(false);
      setIsOpen(true);
    },
    close: () => setIsOpen(false),
  }));

  const onSubmit = (data: z.infer<typeof changePasswordSchema>) => {
    setIsSuccess(false);
    updateUserPassword(
      {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      },
      {
        onSuccess: () => {
          reset();
          setIsSuccess(true);
        },
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="w-[95%] rounded-lg">
        <DialogDescription></DialogDescription>
        <DialogHeader>
          <DialogTitle>變更密碼</DialogTitle>
        </DialogHeader>

        <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label>舊密碼</Label>
            <Input type="password" {...register('currentPassword')} />
            {errors.currentPassword && (
              <p className="text-red-500 text-sm">
                {errors.currentPassword.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>新密碼</Label>
            <Input type="password" {...register('newPassword')} />
            {errors.newPassword && (
              <p className="text-red-500 text-sm">
                {errors.newPassword.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>確認新密碼</Label>
            <Input type="password" {...register('confirmPassword')} />
            {errors.confirmPassword && (
              <p className="text-red-500 text-sm">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {updateError && !isPending && (
            <p className="text-red-500 text-sm" role="alert">
              變更失敗，請確認舊密碼是否正確。
            </p>
          )}
          {isSuccess && (
            <p className="text-sm text-muted-foreground">密碼已變更</p>
          )}

          <Button
            variant="accent"
            className="w-full"
            type="submit"
            disabled={isPending}
          >
            變更新密碼
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
});

ChangePasswordDialog.displayName = 'ChangePasswordDialog';

export default ChangePasswordDialog;
