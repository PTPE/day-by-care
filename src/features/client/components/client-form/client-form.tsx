'use client';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { useParams, useRouter } from 'next/navigation';

import Label from '@/ui/label';
import Input from '@/ui/input';
import DatePicker from '@/ui/date-picker';
import Button from '@/ui/button';
import ClientIconSelectDialog from '@/features/client/components/client-icon-select-dialog';
import ClientServiceSelect from '@/features/client/components/client-service-select';
import { clientFormSchema } from '@/features/client/schema/client-form-schema';
import {
  useCreateClient,
  useUpdateClient,
} from '@/features/client/hooks/query';
import { routes } from '@/const/routes';
import LoadingSpinner from '@/ui/loading-spinner';
import { IncomeCategory, ServiceItemIds } from '@/types/client';
import { incomeCategoryMap } from '@/const/income-category';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui/select';

type Props = {
  defaultValues: z.infer<typeof clientFormSchema>;
};

export default function ClientForm({ defaultValues }: Props) {
  const {
    watch,
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof clientFormSchema>>({
    resolver: zodResolver(clientFormSchema),
    defaultValues,
  });

  const router = useRouter();
  const params = useParams();
  const isEdit = !!params.clientId;

  const {
    mutate: createClient,
    isPending: isCreating,
    error: createError,
  } = useCreateClient({
    onSuccessCb: () => {
      router.push(routes.Clients());
    },
  });

  const {
    mutate: updateClient,
    isPending: isUpdating,
    error: updateError,
  } = useUpdateClient({
    onSuccessCb: () => {
      router.push(routes.Clients());
    },
  });

  const isSubmitting = isCreating || isUpdating;
  const submitError = createError || updateError;
  const birthday = watch('birthday');

  const onSubmit = async (data: z.infer<typeof clientFormSchema>) => {
    if (isEdit) {
      updateClient({ clientId: params.clientId as string, formData: data });
    } else {
      createClient(data);
    }
  };

  return (
    <>
      {isSubmitting && <LoadingSpinner />}
      <form
        className="flex flex-col gap-5 rounded-lg"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="bg-card p-5 rounded-lg space-y-5">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 bg-accent rounded-full " />
            <div className="text-xl font-extrabold tracking-widest">
              基本資料
            </div>
          </div>

          <div className="flex justify-center">
            <ClientIconSelectDialog
              selectedIcon={watch('clientIcon') || ''}
              onSelectIcon={(icon) => setValue('clientIcon', icon)}
            />
          </div>

          <div>
            <Label>案主姓名</Label>
            <Input className="bg-secondary" {...register('clientName')} />
            <p className="text-red-500 text-sm">{errors.clientName?.message}</p>
          </div>

          <div>
            <Label>生日</Label>
            <br />
            <DatePicker
              className="bg-secondary border-border w-full"
              value={birthday ? new Date(birthday) : null}
              placeholder="請選擇生日"
              onChange={(date) => {
                setValue('birthday', format(date, 'yyyy-MM-dd'), {
                  shouldValidate: true,
                });
              }}
            />
            <p className="text-red-500 text-sm">{errors.birthday?.message}</p>
          </div>
          <div>
            <Label>地址</Label>
            <Input className="bg-secondary" {...register('address')} />
            <p className="text-red-500 text-sm">{errors.address?.message}</p>
          </div>
          <div>
            <Label>緊急聯絡人</Label>
            <Input className="bg-secondary" {...register('emergencyContact')} />
            <p className="text-red-500 text-sm">
              {errors.emergencyContact?.message}
            </p>
          </div>
          <div>
            <Label>緊急聯絡人電話</Label>
            <Input
              className="bg-secondary"
              {...register('emergencyContactPhone')}
            />
            <p className="text-red-500 text-sm">
              {errors.emergencyContactPhone?.message}
            </p>
          </div>
          <div>
            <Label>CMS 級數</Label>
            <Select
              onValueChange={(value) => {
                setValue('cms', value, { shouldValidate: true });
              }}
              value={watch('cms') || undefined}
            >
              <div className="flex items-center gap-2">
                <SelectTrigger className="bg-secondary">
                  <SelectValue placeholder="CMS 級數" />
                </SelectTrigger>
              </div>

              <SelectContent>
                <SelectItem value="1">1</SelectItem>
                <SelectItem value="2">2</SelectItem>
                <SelectItem value="3">3</SelectItem>
                <SelectItem value="4">4</SelectItem>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="6">6</SelectItem>
                <SelectItem value="7">7</SelectItem>
                <SelectItem value="8">8</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-red-500 text-sm">{errors.cms?.message}</p>
          </div>
          <div>
            <Label>身份別</Label>
            <Select
              onValueChange={(value: IncomeCategory) => {
                setValue('incomeCategory', value, { shouldValidate: true });
              }}
              value={watch('incomeCategory') || undefined}
            >
              <div className="flex items-center gap-2">
                <SelectTrigger className="bg-secondary">
                  <SelectValue placeholder="身份別" />
                </SelectTrigger>
              </div>

              <SelectContent>
                {Object.entries(incomeCategoryMap).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-red-500 text-sm">
              {errors.incomeCategory?.message}
            </p>
          </div>
          <div>
            <Label>重點看視對象</Label>
            <Select
              onValueChange={(value) => {
                setValue('isHighRisk', value === 'yes', {
                  shouldValidate: true,
                });
              }}
              value={watch('isHighRisk') ? 'yes' : 'no'}
            >
              <div className="flex items-center gap-2">
                <SelectTrigger className="bg-secondary">
                  <SelectValue placeholder="是否為重點看視對象" />
                </SelectTrigger>
              </div>

              <SelectContent>
                <SelectItem value="yes">是</SelectItem>
                <SelectItem value="no">否</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-red-500 text-sm">{errors.isHighRisk?.message}</p>
          </div>
        </div>

        <div className="bg-card p-5 rounded-lg space-y-5">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 bg-accent rounded-full " />
            <div className="text-xl font-extrabold tracking-widest">
              服務項目
            </div>
          </div>
          <div>
            <Label>服務項目</Label>
            <ClientServiceSelect
              onChange={(serviceIds: ServiceItemIds[]) => {
                setValue('serviceItemIds', serviceIds, {
                  shouldValidate: true,
                });
              }}
              serviceItemsIds={watch('serviceItemIds') || []}
            />
            <p className="text-red-500 text-sm">
              {errors.serviceItemIds?.message}
            </p>
          </div>
        </div>

        <div className="bg-card p-5 rounded-lg space-y-5">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 bg-accent rounded-full " />
            <div className="text-xl font-extrabold tracking-widest">
              督導資料
            </div>
          </div>

          <div>
            <Label>督導姓名</Label>
            <Input className="bg-secondary" {...register('supervisorName')} />
            <p className="text-red-500 text-sm">
              {errors.supervisorName?.message}
            </p>
          </div>

          <div>
            <Label>督導電話</Label>
            <Input className="bg-secondary" {...register('supervisorPhone')} />
            <p className="text-red-500 text-sm">
              {errors.supervisorPhone?.message}
            </p>
          </div>

          <div>
            <Label>辦公室電話</Label>
            <Input className="bg-secondary" {...register('officePhone')} />
            <p className="text-red-500 text-sm">
              {errors.officePhone?.message}
            </p>
          </div>
        </div>

        {submitError && (
          <p className="text-red-500 text-sm text-center" role="alert">
            {isEdit ? '更新' : '新增'}案主失敗，請稍後再試。
          </p>
        )}

        <div className="flex gap-5 mb-5">
          <Button
            variant="ghost"
            className="w-full border border-border"
            type="button"
            onClick={() => router.back()}
          >
            取消
          </Button>
          <Button
            type="submit"
            variant="accent"
            className="w-full text-primary-foreground"
            disabled={isSubmitting}
          >
            確定
          </Button>
        </div>
      </form>
    </>
  );
}
