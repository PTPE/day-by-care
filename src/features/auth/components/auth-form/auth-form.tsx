'use client';

import { useState } from 'react';

import FormTypeTabs from './_form-type-tabs';
import SignIn from './_sign-in';
import SignUp from './_sign-up';
import type { FormType } from './_types';

export default function AuthForm() {
  const [formType, setFormType] = useState<FormType>('signIn');

  return (
    <div className="p-5 md:p-10 h-full flex-col flex items-center justify-center">
      <div className="w-full md:w-[65%] md:min-w-[350px] bg-card px-6 md:px-10 py-5 mb-5 rounded-lg">
        測試帳號：test@mail.com
        <br />
        測試密碼：12345678
        <p className="mt-2 text-sm text-muted-foreground">
          測試帳號無法使用 ibon 列印，個案數上限 20 筆。
        </p>
      </div>
      <div className="w-full md:w-[65%] md:min-w-[350px] flex flex-col items-center justify-center gap-5 bg-card rounded-lg shadow-sm p-8">
        <FormTypeTabs formType={formType} onHandleFormType={setFormType} />
        {formType === 'signIn' ? <SignIn /> : <SignUp />}
      </div>
    </div>
  );
}
