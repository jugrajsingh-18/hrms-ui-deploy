/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface ErrorResponseDto {
  /** @example 409 */
  statusCode: number
  /** @example "2026-06-11T10:30:00.000Z" */
  timestamp: string
  /** @example "/users" */
  path: string
  /** @example "A user with this work email already exists" */
  message: object
  /** @example "USER_WORK_EMAIL_ALREADY_EXISTS" */
  code?:
    | 'AUTH_INVALID_CREDENTIALS'
    | 'AUTH_INVALID_REFRESH_TOKEN'
    | 'AUTH_INVALID_SESSION'
    | 'AUTH_INVALID_TOKEN_TYPE'
    | 'AUTH_INVALID_USER'
    | 'ROLE_IDENTIFIER_ALREADY_EXISTS'
    | 'ROLE_NAME_ALREADY_EXISTS'
    | 'ROLE_NOT_FOUND'
    | 'SUPER_ADMIN_ACCESS_REQUIRED'
    | 'SUPER_ADMIN_CANNOT_BE_DELETED'
    | 'SUPER_ADMIN_SEED_EMPLOYEE_CODE_CONFLICT'
    | 'SUPER_ADMIN_SEED_USERS_TABLE_MISSING'
    | 'USER_EMPLOYEE_CODE_ALREADY_EXISTS'
    | 'USER_NOT_FOUND'
    | 'USER_WORK_EMAIL_ALREADY_EXISTS'
  /** @example "Bad Request" */
  error?: string
  /** @example {"workEmail":"alex.morgan@company.com"} */
  details?: object
}

export interface HealthResponseDto {
  /** @example "ok" */
  status: string
  /** @example "ok" */
  database: string
  /** @example "2026-06-11T10:30:00.000Z" */
  timestamp: string
}

export interface RoleResponseDto {
  /** @example "9b95b68d-9a9a-44fa-a68f-e3f38f86ac6d" */
  id: string
  /** @example "HR Manager" */
  name: string
  /** @example "Manages HR operations and employee data" */
  description?: string
  /** @example "hr_manager" */
  identifier: string
  /** @example {"users":["read","create","update"]} */
  defaultPermissions?: object
}

export interface CreateRoleDto {
  /** @example "HR Manager" */
  name: string
  /** @example "Manages HR operations and employee data" */
  description?: string
  /** @example "hr_manager" */
  identifier: string
  /** @example {"users":["read","create","update"]} */
  defaultPermissions?: object
}

export interface UpdateRoleDto {
  /** @example "HR Manager" */
  name?: string
  /** @example "Manages HR operations and employee data" */
  description?: string
  /** @example "hr_manager" */
  identifier?: string
  /** @example {"users":["read","create","update"]} */
  defaultPermissions?: object
}

export interface UserResponseDto {
  id: string
  workEmail: string
  username?: string
  employeeCode?: string
  firstName: string
  lastName: string
  fullName: string
  isSuperAdmin: boolean
  sourceOfHire?: string
  employmentType?: string
  roleIds?: string[]
  employmentStatus?: string
  departmentId?: string
  designationId?: string
  managerId?: string
  managerName?: string
  joiningDate?: string
  probationEndDate?: string
  confirmationDate?: string
  lastWorkingDay?: string
  workLocation?: string
  personalEmail?: string
  personalPhone?: string
  dateOfBirth?: string
  gender?: string
  personalDetails?: object
  workExperience?: object
  educationDetails?: object
  dependent?: object
  /** @format date-time */
  lastLoginAt?: string
  /** @format date-time */
  createdAt: string
  /** @format date-time */
  updatedAt: string
}

export interface CreateUserDto {
  /** @example "alex.morgan" */
  username?: string
  /** @example "alex.morgan@company.com" */
  workEmail: string
  /** @example "EMP-0001" */
  employeeCode?: string
  /** @example "Alex" */
  firstName: string
  /** @example "Morgan" */
  lastName: string
  /** @example "Str0ngPassword!" */
  password: string
  departmentId?: string
  designationId?: string
  managerId?: string
  /** @example "referral" */
  sourceOfHire?: string
  /** @example "full_time" */
  employmentType?: string
  /** @example "active" */
  employmentStatus?: string
  /** @example "2026-06-08" */
  joiningDate?: string
  /** @example "2026-12-08" */
  probationEndDate?: string
  /** @example "2026-12-09" */
  confirmationDate?: string
  /** @example "2027-06-08" */
  lastWorkingDay?: string
  /** @example "Bengaluru" */
  workLocation?: string
  /** @example "alex.personal@example.com" */
  personalEmail?: string
  /** @example "+919999999999" */
  personalPhone?: string
  /** @example "1994-01-15" */
  dateOfBirth?: string
  /** @example "female" */
  gender?: string
  personalDetails?: object
  workExperience?: object
  educationDetails?: object
  dependent?: object
  roleIds?: string[]
}

export interface UpdateUserDto {
  /** @example "alex.morgan" */
  username?: string
  /** @example "alex.morgan@company.com" */
  workEmail?: string
  /** @example "EMP-0001" */
  employeeCode?: string
  /** @example "Alex" */
  firstName?: string
  /** @example "Morgan" */
  lastName?: string
  /** @example "Str0ngPassword!" */
  password?: string
  departmentId?: string
  designationId?: string
  managerId?: string
  /** @example "referral" */
  sourceOfHire?: string
  /** @example "full_time" */
  employmentType?: string
  /** @example "active" */
  employmentStatus?: string
  /** @example "2026-06-08" */
  joiningDate?: string
  /** @example "2026-12-08" */
  probationEndDate?: string
  /** @example "2026-12-09" */
  confirmationDate?: string
  /** @example "2027-06-08" */
  lastWorkingDay?: string
  /** @example "Bengaluru" */
  workLocation?: string
  /** @example "alex.personal@example.com" */
  personalEmail?: string
  /** @example "+919999999999" */
  personalPhone?: string
  /** @example "1994-01-15" */
  dateOfBirth?: string
  /** @example "female" */
  gender?: string
  personalDetails?: object
  workExperience?: object
  educationDetails?: object
  dependent?: object
  roleIds?: string[]
}

export interface LoginDto {
  /** @example "alex.morgan@company.com" */
  workEmail: string
  /** @example "Str0ngPassword!" */
  password: string
  /** @example "web" */
  deviceType?: string
  /** @example "Chrome on macOS" */
  deviceName?: string
}

export interface AuthTokensDto {
  accessToken: string
  refreshToken: string
  sessionId: string
  /** @format date-time */
  expiresAt: string
  user: UserResponseDto
}

export interface RefreshTokenDto {
  refreshToken: string
}

export interface LogoutResponseDto {
  /** @example "Logged out successfully" */
  message: string
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  HeadersDefaults,
  ResponseType,
} from 'axios'
import axios from 'axios'

export type QueryParamsType = Record<string | number, any>

export interface FullRequestParams extends Omit<
  AxiosRequestConfig,
  'data' | 'params' | 'url' | 'responseType'
> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean
  /** request path */
  path: string
  /** content type of request body */
  type?: ContentType
  /** query params */
  query?: QueryParamsType
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType
  /** request body */
  body?: unknown
}

export type RequestParams = Omit<FullRequestParams, 'body' | 'method' | 'query' | 'path'>

export interface ApiConfig<SecurityDataType = unknown> extends Omit<
  AxiosRequestConfig,
  'data' | 'cancelToken'
> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void
  secure?: boolean
  format?: ResponseType
}

export enum ContentType {
  Json = 'application/json',
  JsonApi = 'application/vnd.api+json',
  FormData = 'multipart/form-data',
  UrlEncoded = 'application/x-www-form-urlencoded',
  Text = 'text/plain',
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance
  private securityData: SecurityDataType | null = null
  private securityWorker?: ApiConfig<SecurityDataType>['securityWorker']
  private secure?: boolean
  private format?: ResponseType

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || '',
    })
    this.secure = secure
    this.format = format
    this.securityWorker = securityWorker
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data
  }

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method)

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[method.toLowerCase() as keyof HeadersDefaults]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    }
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === 'object' && formItem !== null) {
      return JSON.stringify(formItem)
    } else {
      return `${formItem}`
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key]
      const propertyContent: any[] = property instanceof Array ? property : [property]

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File
        formData.append(key, isFileType ? formItem : this.stringifyFormItem(formItem))
      }

      return formData
    }, new FormData())
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === 'boolean' ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {}
    const requestParams = this.mergeRequestParams(params, secureParams)
    const responseFormat = format || this.format || undefined

    if (type === ContentType.FormData && body && body !== null && typeof body === 'object') {
      body = this.createFormData(body as Record<string, unknown>)
    }

    if (type === ContentType.Text && body && body !== null && typeof body !== 'string') {
      body = JSON.stringify(body)
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { 'Content-Type': type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    })
  }
}

/**
 * @title HRMS API
 * @version 1.0
 * @contact
 *
 * Human Resource Management System API
 */
export class Api<SecurityDataType extends unknown> extends HttpClient<SecurityDataType> {
  health = {
    /**
     * No description
     *
     * @tags health
     * @name HealthControllerCheck
     * @request GET:/health
     */
    healthControllerCheck: (params: RequestParams = {}) =>
      this.request<HealthResponseDto, ErrorResponseDto>({
        path: `/health`,
        method: 'GET',
        format: 'json',
        ...params,
      }),
  }
  roles = {
    /**
     * No description
     *
     * @tags roles
     * @name RoleControllerFindAll
     * @request GET:/roles
     * @secure
     */
    roleControllerFindAll: (params: RequestParams = {}) =>
      this.request<RoleResponseDto[], ErrorResponseDto>({
        path: `/roles`,
        method: 'GET',
        secure: true,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags roles
     * @name RoleControllerCreate
     * @request POST:/roles
     * @secure
     */
    roleControllerCreate: (data: CreateRoleDto, params: RequestParams = {}) =>
      this.request<RoleResponseDto, ErrorResponseDto>({
        path: `/roles`,
        method: 'POST',
        body: data,
        secure: true,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags roles
     * @name RoleControllerFindOne
     * @request GET:/roles/{id}
     * @secure
     */
    roleControllerFindOne: (id: string, params: RequestParams = {}) =>
      this.request<RoleResponseDto, ErrorResponseDto>({
        path: `/roles/${id}`,
        method: 'GET',
        secure: true,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags roles
     * @name RoleControllerUpdate
     * @request PATCH:/roles/{id}
     * @secure
     */
    roleControllerUpdate: (id: string, data: UpdateRoleDto, params: RequestParams = {}) =>
      this.request<RoleResponseDto, ErrorResponseDto>({
        path: `/roles/${id}`,
        method: 'PATCH',
        body: data,
        secure: true,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags roles
     * @name RoleControllerDelete
     * @request DELETE:/roles/{id}
     * @secure
     */
    roleControllerDelete: (id: string, params: RequestParams = {}) =>
      this.request<void, ErrorResponseDto>({
        path: `/roles/${id}`,
        method: 'DELETE',
        secure: true,
        ...params,
      }),
  }
  users = {
    /**
     * No description
     *
     * @tags users
     * @name UserControllerFindAll
     * @request GET:/users
     * @secure
     */
    userControllerFindAll: (params: RequestParams = {}) =>
      this.request<UserResponseDto[], ErrorResponseDto>({
        path: `/users`,
        method: 'GET',
        secure: true,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags users
     * @name UserControllerCreate
     * @request POST:/users
     * @secure
     */
    userControllerCreate: (data: CreateUserDto, params: RequestParams = {}) =>
      this.request<UserResponseDto, ErrorResponseDto>({
        path: `/users`,
        method: 'POST',
        body: data,
        secure: true,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags users
     * @name UserControllerMe
     * @request GET:/users/me
     * @secure
     */
    userControllerMe: (params: RequestParams = {}) =>
      this.request<UserResponseDto, ErrorResponseDto>({
        path: `/users/me`,
        method: 'GET',
        secure: true,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags users
     * @name UserControllerFindOne
     * @request GET:/users/{id}
     * @secure
     */
    userControllerFindOne: (id: string, params: RequestParams = {}) =>
      this.request<UserResponseDto, ErrorResponseDto>({
        path: `/users/${id}`,
        method: 'GET',
        secure: true,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags users
     * @name UserControllerUpdate
     * @request PATCH:/users/{id}
     * @secure
     */
    userControllerUpdate: (id: string, data: UpdateUserDto, params: RequestParams = {}) =>
      this.request<UserResponseDto, ErrorResponseDto>({
        path: `/users/${id}`,
        method: 'PATCH',
        body: data,
        secure: true,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags users
     * @name UserControllerDelete
     * @request DELETE:/users/{id}
     * @secure
     */
    userControllerDelete: (id: string, params: RequestParams = {}) =>
      this.request<void, ErrorResponseDto>({
        path: `/users/${id}`,
        method: 'DELETE',
        secure: true,
        ...params,
      }),
  }
  auth = {
    /**
     * No description
     *
     * @tags auth
     * @name AuthControllerLogin
     * @request POST:/auth/login
     */
    authControllerLogin: (data: LoginDto, params: RequestParams = {}) =>
      this.request<AuthTokensDto, ErrorResponseDto>({
        path: `/auth/login`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags auth
     * @name AuthControllerRefresh
     * @request POST:/auth/refresh
     */
    authControllerRefresh: (data: RefreshTokenDto, params: RequestParams = {}) =>
      this.request<AuthTokensDto, ErrorResponseDto>({
        path: `/auth/refresh`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags auth
     * @name AuthControllerLogout
     * @request POST:/auth/logout
     * @secure
     */
    authControllerLogout: (params: RequestParams = {}) =>
      this.request<LogoutResponseDto, ErrorResponseDto>({
        path: `/auth/logout`,
        method: 'POST',
        secure: true,
        format: 'json',
        ...params,
      }),
  }
}
