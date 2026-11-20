import 'server-only';

import { addDays } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';

import generateDisposableSet from '@/utils/supabase/generate-disposable-set';

const IBON_FV = '3.4.2';
const TIME_ZONE = 'Asia/Taipei';
const DEADLINE_FORMAT = 'yyyy/MM/dd HH:mm:ss';

// TODO: 通知信箱尚待使用者決定（登入者 email 或環境變數），暫維持原值
const IBON_NOTIFY_EMAIL = 'winnie524722@gmail.com';

type IbonTokens = { token: string; key: string };

type IbonTokensResponse = {
  result: {
    token: string;
    uuid: string;
  };
};

type IbonPinCodeResponse = {
  result: {
    pincode: string;
    deadline?: string;
  };
};

export async function getIbonTokens(): Promise<IbonTokens> {
  const { disposableId, key, t1 } = generateDisposableSet();
  const response = await fetch(
    'https://print-api.ibon.com.tw/api/BaseEntry/GetEntry',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        Data: {
          disposableId,
          fV: IBON_FV,
          key,
          memberToken: '',
          t1,
          t2: '1',
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch ibon tokens');
  }

  const data = (await response.json()) as IbonTokensResponse;

  return { token: data.result.token, key: data.result.uuid };
}

/**
 * 將 ibon 回傳的 deadline 轉成台北時間字串。
 * - 帶時區的 ISO 字串：換算成台北時間
 * - 不帶時區的字串：視為 ibon 已給台北時間，原樣回傳
 * - 缺值或無法解析：退回「現在 + 2 天」（台北時間）
 */
function toTaipeiDeadline(deadline: string | undefined, now: Date): string {
  if (deadline) {
    const hasZone = /(Z|[+-]\d{2}:?\d{2})$/i.test(deadline.trim());
    if (!hasZone) return deadline;

    const parsed = new Date(deadline);
    if (!Number.isNaN(parsed.getTime())) {
      return formatInTimeZone(parsed, TIME_ZONE, DEADLINE_FORMAT);
    }
  }

  return formatInTimeZone(addDays(now, 2), TIME_ZONE, DEADLINE_FORMAT);
}

export async function getPinCode({ token, key }: IbonTokens) {
  const response = await fetch(
    'https://print-api.ibon.com.tw/api/IbonUpload/GetPincode',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token,
        FV: IBON_FV,
        Key: key,
      },
      body: JSON.stringify({
        Data: {
          email: IBON_NOTIFY_EMAIL,
          SelectType: 'FNOMAL',
          User: 'guest',
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch ibon pin code');
  }

  const data = (await response.json()) as IbonPinCodeResponse;

  return {
    pincode: data.result.pincode,
    deadline: toTaipeiDeadline(data.result.deadline, new Date()),
  };
}

export async function uploadFile({
  bufferArr,
  fileName,
  pincode,
  uploadTime,
}: {
  bufferArr: string[];
  fileName: string;
  pincode: string;
  uploadTime: string;
}) {
  const responses = await Promise.all(
    bufferArr.map((buffer, index) =>
      fetch('https://www.ibon.com.tw/qwsapi2/api/Upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ExtParameter: {
            fileName,
            fileSerial: index + 1,
            filesize: Buffer.from(buffer, 'base64').length,
            isMultiFile: bufferArr.length > 1,
            pincode,
            note1: null,
            note2: null,
            note3: null,
            uploadTime,
            useMode: 'API',
          },
          buffer,
          offset: 0,
        }),
      })
    )
  );

  if (responses.some((res) => !res.ok)) {
    throw new Error('Failed to upload file');
  }

  return Promise.all(responses.map((res) => res.json()));
}

export async function sendNotifyEmail({
  pincode,
  token,
  key,
}: IbonTokens & { pincode: string }) {
  const response = await fetch(
    'https://print-api.ibon.com.tw/api/IbonUpload/SendNotifyMail',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token,
        FV: IBON_FV,
        Key: key,
      },
      body: JSON.stringify({
        Data: {
          pincode,
          selectType: 'FNOMAL',
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error('Failed to send notify email');
  }

  return response.json();
}

export async function uploadToIbonAndNotify({
  bufferArr,
  fileName,
}: {
  bufferArr: string[];
  fileName: string;
}) {
  const tokens = await getIbonTokens();
  const { pincode, deadline } = await getPinCode(tokens);
  const uploadTime = formatInTimeZone(
    new Date(),
    TIME_ZONE,
    'yyyyMMddHHmmssSSS'
  );

  await uploadFile({ bufferArr, fileName, pincode, uploadTime });
  await sendNotifyEmail({ pincode, ...tokens });

  return { pincode, deadline };
}
