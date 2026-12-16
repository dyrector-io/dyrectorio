import { DYO_LABEL_CONTAINER_PREFIX, DYO_LABEL_SERVICE_CATEGORY, DYO_SERVICE_CATEGORY_INTERNAL } from '@app/const'
import { DyoConfirmationModalConfig } from '@app/elements/dyo-modal'
import useAnchor from '@app/hooks/use-anchor'
import useConfirmation from '@app/hooks/use-confirmation'
import { FilterConfig, TextFilter, textFilterFor, useFilters } from '@app/hooks/use-filters'
import useTeamRoutes from '@app/hooks/use-team-routes'
import useWebSocket from '@app/hooks/use-websocket'
import {
  Container,
  ContainerCommandMessage,
  ContainerOperation,
  ContainerState,
  ContainersStateListMessage,
  DeleteContainerMessage,
  NodeDetails,
  WS_TYPE_CONTAINERS_STATE_LIST,
  WS_TYPE_CONTAINER_COMMAND,
  WS_TYPE_DELETE_CONTAINER,
  WS_TYPE_WATCH_CONTAINERS_STATE,
  WatchContainerStateMessage,
  containerPortsToString,
  containerPrefixNameOf,
} from '@app/models'
import { ANCHOR_EDIT } from '@app/routes'
import { utcDateToLocale } from '@app/utils'
import useTranslation from 'next-translate/useTranslation'
import { QA_DIALOG_LABEL_DELETE_CONTAINER } from 'quality-assurance'
import { useEffect, useState } from 'react'
import useNodeState from './use-node-state'

export type NodeDetailsSection = 'editing' | 'containers' | 'logs' | 'deployments'

export type ContainerTargetStates = Record<string, ContainerState> // containerName to targetState

export type NodeContainersFilter = TextFilter & {
  showAll: boolean
  prefix?: string
}

export type NodeDetailsState = {
  section: NodeDetailsSection
  node: NodeDetails
  confirmationModal: DyoConfirmationModalConfig
  containerTargetStates: ContainerTargetStates
  containerFilters: FilterConfig<Container, NodeContainersFilter>
  prefixes: string[]
}

export type NodeDetailsActions = {
  onNodeEdited: (node: NodeDetails, shouldClose: boolean) => void
  setSection: (section: NodeDetailsSection) => void
  setEditing: (editing: boolean) => void
  onStartContainer: (container: Container) => void
  onStopContainer: (container: Container) => void
  onRestartContainer: (container: Container) => void
  onDeleteContainer: (container: Container) => void
}

const prefixOf = (container: Container): string | null => {
  if (
    DYO_LABEL_SERVICE_CATEGORY in container.labels &&
    container.labels[DYO_LABEL_SERVICE_CATEGORY] === DYO_SERVICE_CATEGORY_INTERNAL
  ) {
    return null
  }

  if (DYO_LABEL_CONTAINER_PREFIX in container.labels) {
    return container.labels[DYO_LABEL_CONTAINER_PREFIX]
  }

  return null
}

const containerShowAllFilter = (items: Container[], filter: NodeContainersFilter) => {
  if (filter.showAll) {
    return items
  }

  return items.filter(it => !!prefixOf(it))
}

const containerPrefixFilter = (items: Container[], filter: NodeContainersFilter) => {
  if (!filter.prefix || filter.prefix === '') {
    return items
  }

  return items.filter(it => {
    const prefix = prefixOf(it)
    return prefix === filter.prefix
  })
}

export type NodeDetailsStateOptions = {
  node: NodeDetails
  prefixFilter?: string
}

const useNodeDetailsState = (options: NodeDetailsStateOptions): [NodeDetailsState, NodeDetailsActions] => {
  const { t } = useTranslation('common')
  const routes = useTeamRoutes()
  const anchor = useAnchor()

  const [section, setSection] = useState<NodeDetailsSection>('containers')
  const [node, setNode] = useNodeState(options.node)
  const [prefixes, setPrefixes] = useState<string[]>([''])
  const [confirmationModal, confirm] = useConfirmation()

  useEffect(() => {
    setSection(anchor === ANCHOR_EDIT ? 'editing' : 'containers')
  }, [anchor])

  const sock = useWebSocket(routes.node.detailsSocket(node.id))

  const onNodeEdited = (newNode: NodeDetails, shouldClose: boolean) => {
    setNode(newNode)

    if (shouldClose) {
      setSection('containers')
    }
  }

  const [containerTargetStates, setContainerTargetStates] = useState<ContainerTargetStates>({})
  const containerFilters = useFilters<Container, NodeContainersFilter>({
    initialData: [],
    filters: [
      textFilterFor<Container>(it => [
        it.id.name,
        it.id.prefix,
        it.state,
        it.reason,
        it.imageName,
        it.imageTag,
        containerPortsToString(it.ports, it.ports.length),
        utcDateToLocale(it.createdAt),
      ]),
      containerShowAllFilter,
      containerPrefixFilter,
    ],
    initialFilter: {
      text: '',
      showAll: node.type === 'k8s',
      prefix: options.prefixFilter ?? null,
    },
  })

  useEffect(() => {
    if (node.status === 'connected') {
      sock.send(WS_TYPE_WATCH_CONTAINERS_STATE, { prefix: '' } satisfies WatchContainerStateMessage)
    }
  }, [node.status, sock])

  useEffect(() => {
    if (node.status !== 'connected' && containerFilters.items.length > 0) {
      containerFilters.setItems([])
    }
  }, [node.status, containerFilters])

  sock.on(WS_TYPE_CONTAINERS_STATE_LIST, (message: ContainersStateListMessage) => {
    containerFilters.setItems(message.containers)

    const newTargetStates = {
      ...containerTargetStates,
    }
    message.containers.forEach(container => {
      const { state } = container
      const name = containerPrefixNameOf(container.id)

      const targetState = containerTargetStates[name]
      if (targetState && targetState === state) {
        delete newTargetStates[name]
      }
    })

    if (Object.keys(newTargetStates).length !== Object.keys(containerTargetStates).length) {
      setContainerTargetStates(newTargetStates)
    }

    setPrefixes(['', ...Array.from(new Set(message.containers.map(it => prefixOf(it)).filter(it => !!it)))])
  })

  const setEditing = (editing: boolean) => setSection(editing ? 'editing' : 'containers')

  const sendContainerCommand = (container: Container, operation: ContainerOperation) => {
    sock.send(WS_TYPE_CONTAINER_COMMAND, {
      container: container.id,
      operation,
    } satisfies ContainerCommandMessage)
  }

  const setTargetStateFor = (container: Container, state: ContainerState) => {
    const newTargetStates = {
      ...containerTargetStates,
    }

    const name = containerPrefixNameOf(container.id)
    newTargetStates[name] = state
    setContainerTargetStates(newTargetStates)
  }

  const onStartContainer = (container: Container) => {
    setTargetStateFor(container, 'running')
    sendContainerCommand(container, 'start')
  }

  const onStopContainer = (container: Container) => {
    setTargetStateFor(container, 'exited')
    sendContainerCommand(container, 'stop')
  }

  const onRestartContainer = (container: Container) => {
    setTargetStateFor(container, 'running')
    sendContainerCommand(container, 'restart')
  }

  const onDeleteContainer = async (container: Container) => {
    const confirmed = await confirm({
      qaLabel: QA_DIALOG_LABEL_DELETE_CONTAINER,
      title: t('areYouSure'),
      description: t('areYouSureDeleteName', { name: containerPrefixNameOf(container.id) }),
      confirmText: t('delete'),
      confirmColor: 'bg-error-red',
    })

    if (!confirmed) {
      return
    }

    sock.send(WS_TYPE_DELETE_CONTAINER, {
      container: container.id,
    } satisfies DeleteContainerMessage)
  }

  return [
    {
      section,
      node,
      containerTargetStates,
      confirmationModal,
      containerFilters,
      prefixes,
    },
    {
      onNodeEdited,
      setSection,
      setEditing,
      onStartContainer,
      onStopContainer,
      onRestartContainer,
      onDeleteContainer,
    },
  ]
}

export default useNodeDetailsState
