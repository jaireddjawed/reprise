import type { DescService } from '@bufbuild/protobuf';
import { useAuth } from '@clerk/expo';
import { createClient, type Client, type Interceptor } from '@connectrpc/connect';
import { createConnectTransport } from '@connectrpc/connect-web';
import { useMemo } from 'react';

const baseUrl = `${process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000'}/api`;

// Returns a typed client for one of the API's Connect services, generated from
// packages/api/proto. Each call sends a fresh Clerk session token, since
// getToken refreshes the short-lived token when it's about to expire.
export function useApiClient<T extends DescService>(service: T): Client<T> {
  const { getToken } = useAuth();

  return useMemo(() => {
    const authenticate: Interceptor = (next) => async (request) => {
      const token = await getToken();
      if (token) {
        request.header.set('Authorization', `Bearer ${token}`);
      }
      return next(request);
    };
    const transport = createConnectTransport({ baseUrl, interceptors: [authenticate] });

    return createClient(service, transport);
  }, [service, getToken]);
}
