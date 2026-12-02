import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { API_ENDPOINTS } from '../endpoints';
import { type CreatePimEmployeePayload } from '../schemas/employee.schema';
import { envConfig } from '../../config/env.config';

export class PimApiClient {
  private readonly request: APIRequestContext;
  private readonly baseUrl: string;
  private cachedCsrfToken: string | null | undefined = undefined;

  constructor(
    request: APIRequestContext,
    baseUrl: string = envConfig.apiBaseUrl,
  ) {
    this.request = request;
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  private resolveUrl(endpoint: string): string {
    return `${this.baseUrl}${endpoint}`;
  }

  /**
   * Extracts any CSRF / request token embedded in OrangeHRM 5 HTML meta/component props if required.
   */
  private async resolveSecurityHeaders(): Promise<Record<string, string>> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Origin: this.baseUrl,
      Referer: `${this.baseUrl}${API_ENDPOINTS.pages.dashboard}`,
      'X-Requested-With': 'XMLHttpRequest',
    };

    if (this.cachedCsrfToken === undefined) {
      try {
        const htmlResp = await this.request.get(
          this.resolveUrl(API_ENDPOINTS.pages.dashboard),
        );
        if (htmlResp.ok()) {
          const html = await htmlResp.text();
          const metaMatch =
            html.match(/name=["']csrf-token["']\s+content=["']([^"']+)["']/i) ??
            html.match(/:token=["']"&quot;([^&"]+)&quot;"["']/i) ??
            html.match(/token="([^"]+)"/i);
          this.cachedCsrfToken = metaMatch ? metaMatch[1] : null;
        } else {
          this.cachedCsrfToken = null;
        }
      } catch {
        this.cachedCsrfToken = null;
      }
    }

    if (this.cachedCsrfToken) {
      headers['X-CSRF-TOKEN'] = this.cachedCsrfToken;
    }

    return headers;
  }

  async listEmployees(params?: {
    limit?: number;
    offset?: number;
    employeeId?: string;
    nameOrId?: string;
  }): Promise<APIResponse> {
    const headers = await this.resolveSecurityHeaders();
    const query: Record<string, string | number> = {
      limit: params?.limit ?? 50,
      offset: params?.offset ?? 0,
    };
    if (params?.employeeId) {
      query.employeeId = params.employeeId;
    }
    if (params?.nameOrId) {
      query.nameOrId = params.nameOrId;
    }

    return this.request.get(this.resolveUrl(API_ENDPOINTS.pim.employees), {
      headers,
      params: query,
    });
  }

  async createEmployee(
    payload: CreatePimEmployeePayload,
  ): Promise<APIResponse> {
    const headers = await this.resolveSecurityHeaders();
    return this.request.post(this.resolveUrl(API_ENDPOINTS.pim.employees), {
      headers,
      data: {
        firstName: payload.firstName,
        middleName: payload.middleName,
        lastName: payload.lastName,
        empPicture: payload.empPicture ?? null,
        employeeId: payload.employeeId,
      },
    });
  }

  async deleteEmployees(empNumbers: number[]): Promise<APIResponse> {
    const headers = await this.resolveSecurityHeaders();
    return this.request.delete(this.resolveUrl(API_ENDPOINTS.pim.employees), {
      headers,
      data: {
        ids: empNumbers,
      },
    });
  }

  async findEmpNumberByEmployeeId(
    employeeId: string,
  ): Promise<number | undefined> {
    const resp = await this.listEmployees({ employeeId, limit: 10 });
    if (!resp.ok()) {
      return undefined;
    }
    const body = (await resp.json()) as {
      data?: Array<{ empNumber: number; employeeId: string | null }>;
    };
    const match = body.data?.find((item) => item.employeeId === employeeId);
    return match?.empNumber;
  }
}
