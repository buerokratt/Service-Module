import { useExtendUserSessionMutation } from '@buerokratt-ria/header';
import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { redirectToLoginIfUnauthorized } from './handle-unauthorized';
import api from './api';
import apiDev from './api-dev';
import apiDevV2 from './api-dev-v2';
import apiAn from './analytics-api';
import auth from './auth';
import serviceApi from './service-api';
import servicesApi from './services-api';

const AxiosInterceptor = ({ children }) => {
  const { t } = useTranslation();
  const { mutateAsync: extendSession } = useExtendUserSessionMutation();
  const refreshPromise = useRef<Promise<unknown> | null>(null);

  useLayoutEffect(() => {
    const resInterceptor = (response: any) => {
      import.meta.env.DEBUG_ENABLED && console.debug(response);
      return response;
    };

    const errInterceptor = (error: any) => {
      import.meta.env.DEBUG_ENABLED && console.debug(error);

      const message = t('global.notificationErrorMsg');
      return Promise.reject(
        new Error(t(`errors.${error.response?.data?.response}`, { defaultValue: message }) ?? message),
      );
    };

    const handleUnauthorizedResponse = (client: AxiosInstance) => async (error: AxiosError) => {
      const config = error.config as (InternalAxiosRequestConfig & { _sessionRetried?: boolean }) | undefined;
      const responseBody = (error.response?.data as { response?: { code?: string } } | undefined)?.response;
      if (error.response?.status === 401 && responseBody?.code === 'REFRESH' && config && !config._sessionRetried) {
        config._sessionRetried = true;
        if (!refreshPromise.current) {
          refreshPromise.current = extendSession().finally(() => {
            refreshPromise.current = null;
          });
        }
        await refreshPromise.current;
        return client.request(config);
      }

      if (error.response?.status === 401 && responseBody?.code !== 'REFRESH') {
        redirectToLoginIfUnauthorized(error);
      }
      return Promise.reject(error);
    };

    const clients = [api, apiDev, apiAn, auth, serviceApi, servicesApi];
    if (import.meta.env.REACT_APP_LOCAL !== 'true') {
      clients.push(apiDevV2);
    }

    const interceptors = clients.map((client) => ({
      client,
      auth: client.interceptors.response.use(undefined, handleUnauthorizedResponse(client)),
      response: client.interceptors.response.use(resInterceptor, errInterceptor),
    }));

    return () => {
      interceptors.forEach(({ client, auth: authId, response }) => {
        client.interceptors.response.eject(authId);
        client.interceptors.response.eject(response);
      });
    };
  }, [t, extendSession]);

  return children;
};

export default AxiosInterceptor;
