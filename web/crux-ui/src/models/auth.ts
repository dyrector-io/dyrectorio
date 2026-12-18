import {
  ContinueWith,
  ContinueWithVerificationUi,
  Identity,
  UpdateLoginFlowWithOidcMethod,
  UpdateLoginFlowWithPasswordMethod,
  UpdateRecoveryFlowWithCodeMethod,
  UpdateRegistrationFlowWithOidcMethod,
  UpdateRegistrationFlowWithPasswordMethod,
  UpdateSettingsFlowWithOidcMethod,
  UpdateSettingsFlowWithPasswordMethod,
  UpdateSettingsFlowWithProfileMethod,
} from '@ory/kratos-client'

export type AxiosErrorResponse<T> = {
  status: number
  headers: object
  data?: T
}

export type AxiosError<T> = {
  response?: AxiosErrorResponse<T>
}

export type Logout = {
  url: string
}

export const AUTHENTICATION_METHOD_VALUES = ['password', 'oidc'] as const
export type AuthenticationMethod = (typeof AUTHENTICATION_METHOD_VALUES)[number]

export const OIDC_PROVIDER_VALUES = ['google', 'gitlab', 'github', 'azure'] as const
export type OidcProvider = (typeof OIDC_PROVIDER_VALUES)[number]

export type OidcAvailability = {
  gitlab: boolean
  github: boolean
  google: boolean
  azure: boolean
}

export type OidcConnectorAction = 'link' | 'unlink'

export const oidcEnabled = (oidc: OidcAvailability) => oidc.gitlab || oidc.github || oidc.google || oidc.azure

type LoginBase = {
  method: AuthenticationMethod
  flow: string
  csrfToken: string
  captcha?: string
}

export type LoginWithPassword = LoginBase & {
  method: 'password'
  email: string
  password: string
}

export type LoginWithOidc = LoginBase & {
  method: 'oidc'
  provider: OidcProvider
}

export type Login = LoginWithPassword | LoginWithOidc

type PasswordMethod = { method: 'password' }
type OidcMethod = { method: 'oidc' }
type CodeMethod = { method: 'code' }
type ProfileMethod = { method: 'profile' }

export type UpdateRegistrationWithPassword = UpdateRegistrationFlowWithPasswordMethod & PasswordMethod
export type UpdateRegistrationWithOidc = UpdateRegistrationFlowWithOidcMethod & OidcMethod

export type UpdateLoginWithPassword = UpdateLoginFlowWithPasswordMethod & PasswordMethod
export type UpdateLoginWithOidc = UpdateLoginFlowWithOidcMethod & OidcMethod

export type UpdateRecoveryWithCode = UpdateRecoveryFlowWithCodeMethod & CodeMethod

export type UpdateSettingsWithPassword = UpdateSettingsFlowWithPasswordMethod & PasswordMethod
export type UpdateSettingsWithOidc = UpdateSettingsFlowWithOidcMethod & OidcMethod
export type UpdateSettingsWithProfile = UpdateSettingsFlowWithProfileMethod & ProfileMethod

type RegisterBase = {
  flow: string
  method: AuthenticationMethod
  csrfToken: string
  captcha?: string
}

export type RegisterWithPassword = RegisterBase & {
  method: 'password'
  email: string
  password: string
  firstName: string
  lastName?: string
}

export type RegisterWithOidc = RegisterBase & {
  method: 'oidc'
  provider: OidcProvider
  email?: string
  firstName?: string
  lastName?: string
}

export type Register = RegisterWithPassword | RegisterWithOidc

export type RecoverEmail = {
  flow: string
  csrfToken: string
  captcha?: string
  email?: string
  code?: string
}

const KRATOS_LOCATION_CHANGE_REQUIRED = 'browser_location_change_required'
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const KRATOS_LOCATION_CHANGE_REQUIRED_TYPE_VALUE = [KRATOS_LOCATION_CHANGE_REQUIRED] as const

export type KratosLocationChangeRequiredError = {
  error: {
    id: (typeof KRATOS_LOCATION_CHANGE_REQUIRED_TYPE_VALUE)[number]
  }
  redirect_browser_to: string
}

const KRATOS_VERIFIED_ADDRESS_REQUIRED = 'session_verified_address_required'

export type KratosVerifiedAddressRequiredError = {
  error: {
    id: typeof KRATOS_VERIFIED_ADDRESS_REQUIRED
    details?: {
      continue_with?: ContinueWith[]
    }
  }
}

export type LoginVerificationRequiredError = {
  verificationFlowId: string
}

export type VerifyEmail = {
  flow: string
  csrfToken: string
  captcha?: string
  email?: string
  code?: string
}

export type CreateAccount = {
  flow: string
  code: string
  team: string
}

export type EditProfile = {
  flow: string
  csrfToken: string
  email: string
  firstName: string
  lastName: string
}

export type ChangePassword = {
  flow: string
  csrfToken: string
  password: string
}

export type IdentityPublicMetadata = {
  recovered: string
  disableOnboarding?: boolean
}

export type IdentityTraitsName = {
  first?: string
  last?: string
}

export type IdentityTraits = {
  email: string
  name?: IdentityTraitsName
}

export const nameOfIdentity = (identity: Identity): string => {
  const traits = identity.traits as IdentityTraits
  const firstName = traits?.name?.first
  const lastName = traits?.name?.last

  if (firstName) {
    return !lastName ? firstName : `${firstName} ${lastName}`
  }

  if (lastName) {
    return lastName
  }

  return ''
}

export const toKratosLocationChangeRequiredError = (
  err: Error,
): AxiosErrorResponse<KratosLocationChangeRequiredError> => {
  const error = err as AxiosError<KratosLocationChangeRequiredError>

  if (!error.response) {
    return null
  }

  const resp = error.response
  if (
    resp.status === 422 &&
    resp.data?.error?.id === KRATOS_LOCATION_CHANGE_REQUIRED &&
    resp.data?.redirect_browser_to
  ) {
    return resp
  }

  return null
}

/**
 * Kratos' require_verified_address login hook answers JSON requests with a 403,
 * which contains the verification flow it has already created (and sent the code for).
 * Returns the id of that flow, or null if the error is something else.
 */
export const verificationFlowIdOfKratosError = (err: Error): string | null => {
  const error = err as AxiosError<KratosVerifiedAddressRequiredError>

  const resp = error.response
  if (resp?.status !== 403 || resp.data?.error?.id !== KRATOS_VERIFIED_ADDRESS_REQUIRED) {
    return null
  }

  const continueWith = resp.data.error.details?.continue_with?.find(it => it.action === 'show_verification_ui') as
    ContinueWithVerificationUi | undefined

  return continueWith?.flow?.id ?? null
}
