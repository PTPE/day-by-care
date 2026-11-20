import { useFormContext, useFormState } from 'react-hook-form';

import Input from '@/ui/input';

type Props = {
  fieldName: string;
  onRemove: () => void;
};

export default function ServiceTimeItem({ fieldName, onRemove }: Props) {
  const { register, getFieldState } = useFormContext();
  // 訂閱 errors，欄位錯誤變動時才會重新渲染
  const formState = useFormState({ name: fieldName });
  const errorMessage = getFieldState(`${fieldName}.end`, formState).error
    ?.message;

  return (
    <div className="flex gap-2 flex-col items-center bg-secondary rounded-md p-2 border border-line">
      <div className="text-sm self-start flex items-center justify-between w-full">
        <div>開始</div>
        <button
          type="button"
          aria-label="刪除時段"
          className="-my-2 -mr-1 h-9 w-9 flex items-center justify-center rounded-md cursor-pointer hover:bg-destructive/10"
          onClick={onRemove}
        >
          <span className="icon-[solar--trash-bin-minimalistic-outline] text-lg text-destructive" />
        </button>
      </div>
      <Input
        type="time"
        {...register(`${fieldName}.start`)}
        className="inline w-[130px]"
      />
      <div className="text-sm self-start">結束</div>
      <Input
        type="time"
        {...register(`${fieldName}.end`)}
        className="inline w-[130px]"
        aria-invalid={!!errorMessage}
      />
      {errorMessage && (
        <p className="text-red-500 text-xs w-[130px]">{errorMessage}</p>
      )}
    </div>
  );
}
