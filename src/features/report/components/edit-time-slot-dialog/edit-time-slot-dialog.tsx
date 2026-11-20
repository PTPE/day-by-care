import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';

import { useFieldArray, useForm } from 'react-hook-form';
import { zhTW } from 'date-fns/locale';
import { format } from 'date-fns';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/ui/dialog';
import Button from '@/ui/button';
import { ServiceLog } from '@/features/report/types';
import { useUpdateServiceTimeByDay } from '@/hooks/query';

import TimeSlot from './_time-slot';

type Props = {
  serviceLog: ServiceLog;
};

type TimeSlotValue = { startTime: string; endTime: string };

const isBlankSlot = (slot: TimeSlotValue) => !slot.startTime && !slot.endTime;

// 只有開始時間（已簽到未簽退）視為有效；空白列由送出時過濾
function validateSlot(slot: TimeSlotValue): string | null {
  if (isBlankSlot(slot)) return null;
  if (!slot.startTime) return '請填寫開始時間';
  if (slot.endTime && slot.endTime <= slot.startTime) {
    return '結束時間需晚於開始時間';
  }
  return null;
}

export type EditTimeSlotDialogRef = {
  open: () => void;
  close: () => void;
};

const EditTimeSlotDialog = forwardRef<EditTimeSlotDialogRef, Props>(
  ({ serviceLog }, ref) => {
    const [open, setOpen] = useState(false);

    const [slotErrors, setSlotErrors] = useState<(string | null)[]>([]);

    const { control, register, handleSubmit, reset } = useForm({
      defaultValues: {
        serviceTime: serviceLog.serviceTime,
      },
    });

    const { fields, remove, update, append } = useFieldArray({
      control,
      name: 'serviceTime',
    });

    const {
      mutate: updateServiceTime,
      isPending: isUpdating,
      error: updateError,
    } = useUpdateServiceTimeByDay({
      onSuccessCb: () => setOpen(false),
    });

    useImperativeHandle(ref, () => ({
      open: () => setOpen(true),
      close: () => setOpen(false),
    }));

    const handleRemove = (index: number) => {
      setSlotErrors([]);
      if (fields.length === 1) update(0, { startTime: '', endTime: '' });
      else remove(index);
    };

    const handleRemoveAll = () => {
      setSlotErrors([]);
      reset({ serviceTime: [{ startTime: '', endTime: '' }] });
    };

    const onSubmit = (data: { serviceTime: TimeSlotValue[] }) => {
      const errors = data.serviceTime.map(validateSlot);
      setSlotErrors(errors);
      if (errors.some(Boolean)) return;

      const filledSlots = data.serviceTime.filter((slot) => !isBlankSlot(slot));

      // 全部清空時仍送一筆空白列，讓 replace_day_schedules 知道要清掉哪一天
      const slotsToSave =
        filledSlots.length > 0 ? filledSlots : [{ startTime: '', endTime: '' }];

      updateServiceTime({
        clientId: serviceLog.clientId,
        serviceTimePerDay: slotsToSave.map((slot) => ({
          date: serviceLog.date,
          serviceTime: slot,
        })),
      });
    };

    useEffect(() => {
      if (!open) {
        reset({ serviceTime: serviceLog.serviceTime });
        setSlotErrors([]);
      }
    }, [open, reset, serviceLog.serviceTime]);

    if (!open) return null;

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogDescription />
        <DialogContent className="w-[95%] rounded-lg max-h-[90%] overflow-y-auto">
          <DialogTitle className="text-primary font-bold text-lg text-start">
            {serviceLog.clientName} -{' '}
            {format(serviceLog.date, 'yyyy/M/d（eeeee）', { locale: zhTW })}
          </DialogTitle>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-3">
                {fields.map((field, index) => (
                  <div key={field.id}>
                    <TimeSlot
                      register={register}
                      index={index}
                      onRemove={() => handleRemove(index)}
                    />
                    {slotErrors[index] && (
                      <p className="text-red-500 text-sm">
                        {slotErrors[index]}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  className="border-destructive text-destructive hover:bg-destructive/20"
                  onClick={handleRemoveAll}
                >
                  刪除全部
                </Button>
                <Button
                  variant="accent"
                  className="text-primary-foreground"
                  onClick={() => {
                    append({ startTime: '', endTime: '' });
                  }}
                >
                  新增時段
                </Button>
              </div>

              {updateError && (
                <p className="text-red-500 text-sm text-center" role="alert">
                  更新失敗，請稍後再試。
                </p>
              )}

              <div className="flex flex-col gap-2">
                <Button type="submit" disabled={isUpdating}>
                  {isUpdating ? '修改中...' : '確認更改'}
                </Button>
                <Button
                  variant="ghost"
                  className="border border-border"
                  onClick={() => setOpen(false)}
                >
                  取消
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    );
  }
);

EditTimeSlotDialog.displayName = 'EditTimeSlotDialog';

export default EditTimeSlotDialog;
