import { RegistrationFlow, UiNode, UiNodeGroupEnum, UiText } from '@ory/kratos-client'
import { registrationOidcInvalid } from './kratos'

const SIGN_UP_WITH = 1040002
const CONTINUE = 1040003

const requiredError: UiText = { id: 4000002, text: 'Property first is missing.', type: 'error' }

const inputNode = (group: UiNodeGroupEnum, name: string, label?: number, messages: UiText[] = []): UiNode => ({
  type: 'input',
  group,
  attributes: { node_type: 'input', name, type: 'text', disabled: false },
  messages,
  meta: label ? { label: { id: label, text: '', type: 'info' } } : {},
})

const flowOf = (...nodes: UiNode[]): RegistrationFlow =>
  ({
    ui: {
      action: '',
      method: 'POST',
      messages: [],
      nodes,
    },
  }) as RegistrationFlow

describe('registrationOidcInvalid() tests', () => {
  it('given a failed oidc sign up with errors on the default group traits return true', () => {
    const flow = flowOf(
      inputNode('default', 'csrf_token'),
      inputNode('oidc', 'provider', CONTINUE),
      inputNode('default', 'traits.email'),
      inputNode('default', 'traits.name.first', null, [requiredError]),
    )

    expect(registrationOidcInvalid(flow)).toEqual(true)
  })

  it('given a failed oidc sign up with errors on the legacy oidc group traits return true', () => {
    const flow = flowOf(
      inputNode('default', 'csrf_token'),
      inputNode('oidc', 'provider', CONTINUE),
      inputNode('oidc', 'traits.name.first', null, [requiredError]),
    )

    expect(registrationOidcInvalid(flow)).toEqual(true)
  })

  it('given a failed oidc sign up without field errors return false', () => {
    const flow = flowOf(
      inputNode('default', 'csrf_token'),
      inputNode('oidc', 'provider', CONTINUE),
      inputNode('default', 'traits.email'),
    )

    expect(registrationOidcInvalid(flow)).toEqual(false)
  })

  it('given a password registration with errors return false', () => {
    const flow = flowOf(
      inputNode('default', 'csrf_token'),
      inputNode('default', 'traits.email', null, [requiredError]),
      inputNode('password', 'password'),
      inputNode('oidc', 'provider', SIGN_UP_WITH),
    )

    expect(registrationOidcInvalid(flow)).toEqual(false)
  })
})
