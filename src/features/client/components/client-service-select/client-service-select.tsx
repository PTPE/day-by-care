import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui/select';
import { serviceItemMap } from '@/const/service-items';
import { ServiceItemIds } from '@/types/client';

import ServiceChip from './_service-chip';

type Props = {
  onChange: (value: ServiceItemIds[]) => void;
  serviceItemsIds: ServiceItemIds[];
};

const serviceItems = Object.entries(serviceItemMap).map(([key, value]) => ({
  id: key as ServiceItemIds,
  name: value,
}));

export default function ClientServiceSelect({
  onChange,
  serviceItemsIds,
}: Props) {
  const availableItems = serviceItems.filter(
    (item) => !serviceItemsIds.includes(item.id)
  );

  const handleSelectChange = (value: ServiceItemIds) => {
    if (serviceItemsIds.includes(value)) return;
    onChange([...serviceItemsIds, value]);
  };

  return (
    <div>
      {/* value 固定為空字串，選完後回到 placeholder，可以連續新增 */}
      <Select value="" onValueChange={handleSelectChange}>
        <SelectTrigger className="bg-secondary">
          <SelectValue placeholder="新增服務項目" />
        </SelectTrigger>

        <SelectContent>
          {availableItems.map((item) => (
            <SelectItem key={item.id} value={item.id}>
              {item.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="my-3 flex flex-wrap gap-2">
        {serviceItemsIds.map((item) => (
          <ServiceChip
            key={item}
            onDelete={() => {
              onChange(serviceItemsIds.filter((id) => id !== item));
            }}
          >
            {serviceItems.find((service) => service.id === item)?.name}
          </ServiceChip>
        ))}
      </div>
    </div>
  );
}
