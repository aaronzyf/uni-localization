import { FetchHttpClient } from './fetch-http-client';
import type { HttpClient } from './http-client.port';

export const httpClient: HttpClient = new FetchHttpClient();
