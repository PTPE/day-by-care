export type ServiceLog = {
  clientId: string;
  clientName: string;
  date: string;
  serviceTotalHours: number;
  serviceTime: {
    startTime: string;
    endTime: string;
  }[];
};
