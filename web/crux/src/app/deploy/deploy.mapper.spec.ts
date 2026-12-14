import { DeploymentStatusEnum, NodeTypeEnum, ProjectTypeEnum, Storage, VersionTypeEnum } from '.prisma/client'
import { ConfigService } from '@nestjs/config'
import { Test, TestingModule } from '@nestjs/testing'
import { ConcreteContainerConfigData, ContainerConfigData } from 'src/domain/container'
import { DeploymentWithNodeVersion } from 'src/domain/deployment'
import { CommonContainerConfig, DagentContainerConfig, ImportContainer } from 'src/grpc/protobuf/proto/agent'
import { DriverType, NetworkMode, RestartPolicy } from 'src/grpc/protobuf/proto/common'
import EncryptionService from 'src/services/encryption.service'
import AgentService from '../agent/agent.service'
import AuditMapper from '../audit/audit.mapper'
import ConfigBundleMapper from '../config.bundle/config.bundle.mapper'
import ContainerMapper from '../container/container.mapper'
import ImageMapper from '../image/image.mapper'
import NodeMapper from '../node/node.mapper'
import ProjectMapper from '../project/project.mapper'
import RegistryMapper from '../registry/registry.mapper'
import VersionMapper from '../version/version.mapper'
import { DeploymentDto, PatchInstanceDto } from './deploy.dto'
import DeployMapper from './deploy.mapper'

describe('DeployMapper', () => {
  let deployMapper: DeployMapper = null

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [],
      controllers: [],
      providers: [
        ConfigService,
        AuditMapper,
        RegistryMapper,
        VersionMapper,
        ContainerMapper,
        ProjectMapper,
        NodeMapper,
        ImageMapper,
        DeployMapper,
        ConfigBundleMapper,
        {
          provide: EncryptionService,
          useValue: jest.mocked(EncryptionService),
        },
        {
          provide: AgentService,
          useValue: jest.mocked(AgentService),
        },
      ],
    }).compile()

    deployMapper = module.get<DeployMapper>(DeployMapper)
  })

  const fullImage: ContainerConfigData = {
    name: 'img',
    capabilities: [],
    deploymentStrategy: 'recreate',
    expose: 'expose',
    networkMode: 'bridge',
    proxyBuffering: false,
    proxyHeaders: [{ id: 'proxyHeaders', key: 'proxyHeaders' }],
    restartPolicy: 'no',
    tty: false,
    useLoadBalancer: false,
    annotations: {
      deployment: [
        {
          id: 'annotations.deployment',
          key: 'annotations.deployment',
          value: 'annotations.deployment',
        },
      ],
      ingress: [
        {
          id: 'annotations.ingress',
          key: 'annotations.ingress',
          value: 'annotations.ingress',
        },
      ],
      service: [
        {
          id: 'annotations.service',
          key: 'annotations.service',
          value: 'annotations.service',
        },
      ],
    },
    labels: {
      deployment: [
        {
          id: 'labels.deployment',
          key: 'labels.deployment',
          value: 'labels.deployment',
        },
      ],
      ingress: [
        {
          id: 'labels.ingress',
          key: 'labels.ingress',
          value: 'labels.ingress',
        },
      ],
      service: [
        {
          id: 'labels.service',
          key: 'labels.service',
          value: 'labels.service',
        },
      ],
    },
    args: [
      {
        id: 'arg1',
        key: 'arg1',
      },
    ],
    commands: [
      {
        id: 'command1',
        key: 'command1',
      },
    ],
    configContainer: {
      image: 'configCont',
      keepFiles: false,
      path: 'configCont',
      volume: 'configCont',
    },
    corsHeaders: [
      {
        id: 'corsHeaders',
        key: 'corsHeaders',
      },
    ],
    dockerLabels: [
      {
        id: 'dockerLabel1',
        key: 'dockerLabel1',
        value: 'dockerLabel1',
      },
    ],
    environment: [
      {
        id: 'env1',
        key: 'env1',
        value: 'env1',
      },
    ],
    extraLBAnnotations: [
      {
        id: 'lbAnn1',
        key: 'lbAnn1',
        value: 'lbAnn1',
      },
    ],
    healthCheckConfig: {
      liveness: {
        type: 'http',
        port: 1,
        path: 'concrete.healthCheckConf.liveness',
      },
      readiness: {
        type: 'grpc',
        port: 1,
        path: 'concrete.healthCheckConf.readiness',
      },
      startup: {
        type: 'exec',
        command: [
          { id: 'concrete.healthCheckConf.command.first.id', key: 'concrete.healthCheckConf.command.first.key' },
          { id: 'concrete.healthCheckConf.command.second.id', key: 'concrete.healthCheckConf.command.second.key' },
        ],
      },
    },
    storageSet: true,
    storageId: 'storageId',
    storageConfig: {
      bucket: 'storageBucket',
      path: 'storagePath',
    },
    routing: {
      domain: 'domain',
      path: 'path',
      stripPrefix: true,
      uploadLimit: 'uploadLimit',
    },
    initContainers: [
      {
        id: 'initCont1',
        args: [
          {
            id: 'initCont1Args',
            key: 'initCont1Args',
          },
        ],
        command: [
          {
            id: 'initCont1Command',
            key: 'initCont1Command',
          },
        ],
        environment: [
          {
            id: 'initCont1Env',
            key: 'initCont1Env',
            value: 'initCont1Env',
          },
        ],
        image: 'initCont1',
        name: 'initCont1',
        useParentConfig: false,
        volumes: [
          {
            id: 'initCont1Vol1',
            name: 'initCont1Vol1',
            path: 'initCont1Vol1',
          },
        ],
      },
    ],
    logConfig: {
      driver: 'awslogs',
      options: [
        {
          id: 'logConfOps',
          key: 'logConfOps',
          value: 'logConfOps',
        },
      ],
    },
    networks: [
      {
        id: 'network1',
        key: 'network1',
      },
    ],
    portRanges: [
      {
        id: 'portRange1',
        external: {
          from: 1,
          to: 2,
        },
        internal: {
          from: 1,
          to: 2,
        },
      },
    ],
    ports: [
      {
        id: 'port1',
        internal: 1,
        external: 1,
      },
    ],
    resourceConfig: {
      limits: {
        cpu: 'limitCpu',
        memory: 'limitMemory',
      },
      requests: {
        cpu: 'requestCpu',
        memory: 'requestMemory',
      },
    },
    secrets: [
      {
        id: 'secret1',
        key: 'secret1',
        required: false,
      },
    ],
    user: 1,
    volumes: [
      {
        id: 'vol1',
        name: 'vol1',
        path: 'vol1',
        class: 'vol1',
        size: 'vol1',
        type: 'mem',
      },
    ],
    metrics: null,
    expectedState: null,
  }

  const fullInstance: ConcreteContainerConfigData = {
    name: 'instance.img',
    capabilities: [],
    deploymentStrategy: 'recreate',
    expose: 'exposeWithTls',
    networkMode: 'host',
    proxyBuffering: true,
    proxyHeaders: [
      {
        id: 'instance.proxyHeaders',
        key: 'instance.proxyHeaders',
      },
    ],
    restartPolicy: 'onFailure',
    tty: true,
    useLoadBalancer: true,
    annotations: {
      deployment: [
        {
          id: 'instance.annotations.deployment',
          key: 'instance.annotations.deployment',
          value: 'instance.annotations.deployment',
        },
      ],
      ingress: [
        {
          id: 'instance.annotations.ingress',
          key: 'instance.annotations.ingress',
          value: 'instance.annotations.ingress',
        },
      ],
      service: [
        {
          id: 'instance.annotations.service',
          key: 'instance.annotations.service',
          value: 'instance.annotations.service',
        },
      ],
    },
    labels: {
      deployment: [
        {
          id: 'instance.labels.deployment',
          key: 'instance.labels.deployment',
          value: 'instance.labels.deployment',
        },
      ],
      ingress: [
        {
          id: 'instance.labels.ingress',
          key: 'instance.labels.ingress',
          value: 'instance.labels.ingress',
        },
      ],
      service: [
        {
          id: 'instance.labels.service',
          key: 'instance.labels.service',
          value: 'instance.labels.service',
        },
      ],
    },
    args: [
      {
        id: 'instance.arg1',
        key: 'instance.arg1',
      },
    ],
    commands: [
      {
        id: 'instance.command1',
        key: 'instance.command1',
      },
    ],
    configContainer: {
      image: 'instance.configCont',
      keepFiles: true,
      path: 'instance.configCont',
      volume: 'instance.configCont',
    },
    corsHeaders: [
      {
        id: 'instance.corsHeaders',
        key: 'instance.corsHeaders',
      },
    ],
    dockerLabels: [
      {
        id: 'instance.dockerLabel1',
        key: 'instance.dockerLabel1',
        value: 'instance.dockerLabel1',
      },
    ],
    environment: [
      {
        id: 'instance.env1',
        key: 'instance.env1',
        value: 'instance.env1',
      },
    ],
    extraLBAnnotations: [
      {
        id: 'instance.lbAnn1',
        key: 'instance.lbAnn1',
        value: 'instance.lbAnn1',
      },
    ],
    healthCheckConfig: {
      liveness: {
        type: 'http',
        port: 1,
        path: 'concrete.healthCheckConf.liveness',
      },
      readiness: {
        type: 'grpc',
        port: 1,
        path: 'concrete.healthCheckConf.readiness',
      },
      startup: {
        type: 'exec',
        command: [
          { id: 'concrete.healthCheckConf.command.first.id', key: 'concrete.healthCheckConf.command.first.key' },
          { id: 'concrete.healthCheckConf.command.second.id', key: 'concrete.healthCheckConf.command.second.key' },
        ],
      },
    },
    storageSet: true,
    storageId: 'instance.storageId',
    storageConfig: {
      bucket: 'instance.storageBucket',
      path: 'instance.storagePath',
    },
    routing: {
      domain: 'instance.domain',
      path: 'instance.path',
      stripPrefix: true,
      uploadLimit: 'instance.uploadLimit',
    },
    initContainers: [
      {
        id: 'instance.initCont1',
        args: [
          {
            id: 'instance.initCont1Args',
            key: 'instance.initCont1Args',
          },
        ],
        command: [
          {
            id: 'instance.initCont1Command',
            key: 'instance.initCont1Command',
          },
        ],
        environment: [
          {
            id: 'instance.initCont1Env',
            key: 'instance.initCont1Env',
            value: 'instance.initCont1Env',
          },
        ],
        image: 'instance.initCont1',
        name: 'instance.initCont1',
        useParentConfig: true,
        volumes: [
          {
            id: 'instance.initCont1Vol1',
            name: 'instance.initCont1Vol1',
            path: 'instance.initCont1Vol1',
          },
        ],
      },
    ],
    logConfig: {
      driver: 'gcplogs',
      options: [
        {
          id: 'instance.logConfOps',
          key: 'instance.logConfOps',
          value: 'instance.logConfOps',
        },
      ],
    },
    networks: [
      {
        id: 'instance.network1',
        key: 'instance.network1',
      },
    ],
    portRanges: [
      {
        id: 'instance.portRange1',
        external: {
          from: 10,
          to: 20,
        },
        internal: {
          from: 10,
          to: 20,
        },
      },
    ],
    ports: [
      {
        id: 'instance.port1',
        internal: 10,
        external: 10,
      },
    ],
    resourceConfig: {
      limits: {
        cpu: 'instance.limitCpu',
        memory: 'instance.limitMemory',
      },
      requests: {
        cpu: 'instance.requestCpu',
        memory: 'instance.requestMemory',
      },
    },
    secrets: [
      {
        id: 'secret1',
        key: 'instance.secret1',
        required: false,
        encrypted: true,
        value: 'instance.secret1.publicKey',
        publicKey: 'instance.secret1.publicKey',
      },
    ],
    user: 1,
    volumes: [
      {
        id: 'instance.vol1',
        name: 'instance.vol1',
        path: 'instance.vol1',
        class: 'instance.vol1',
        size: 'instance.vol1',
        type: 'rwo',
      },
    ],
    metrics: null,
    expectedState: null,
  }

  const generateUndefinedInstance = (): ConcreteContainerConfigData => {
    const instance: ConcreteContainerConfigData = {}
    Object.keys(fullImage).forEach(key => {
      instance[key] = undefined
    })

    return instance
  }

  describe('instanceConfigToInstanceContainerConfigData', () => {
    it('should overwrite the specified properties only', () => {
      const patch: PatchInstanceDto = {
        config: {
          ports: [
            ...fullImage.ports,
            {
              id: 'instance.new-port',
              internal: 20,
              external: 20,
            },
          ],
        },
      }

      const expected = generateUndefinedInstance()

      expected.ports = [
        ...fullImage.ports,
        {
          id: 'instance.new-port',
          internal: 20,
          external: 20,
        },
      ]

      const actual = deployMapper.concreteConfigDtoToConcreteContainerConfigData(fullImage, {}, patch.config)

      expect(actual).toEqual(expected)
    })

    it('should patch annotations and labels values based on image, when no current instance value present', () => {
      const patch: PatchInstanceDto = {
        config: {
          annotations: {
            ingress: fullInstance.annotations.ingress,
            deployment: undefined,
            service: undefined,
          },
          labels: {
            deployment: fullInstance.labels.deployment,
            ingress: undefined,
            service: undefined,
          },
        },
      }

      const expected = generateUndefinedInstance()

      expected.annotations = {
        ...fullImage.annotations,
        ingress: fullInstance.annotations.ingress,
      }

      expected.labels = {
        ...fullImage.labels,
        deployment: fullInstance.labels.deployment,
      }

      const actual = deployMapper.concreteConfigDtoToConcreteContainerConfigData(fullImage, {}, patch.config)

      expect(actual).toEqual(expected)
    })

    it('should patch annotations and labels values based on instance when instance value is present', () => {
      const annotService = [
        {
          id: 'patch.annotation.service',
          key: 'patch.annotation.service',
          value: 'patch.annotation.service',
        },
      ]

      const labelIngress = [
        {
          id: 'patch.labels.ingress',
          key: 'patch.labels.ingress',
          value: 'patch.labels.ingress',
        },
      ]

      const patch: PatchInstanceDto = {
        config: {
          annotations: {
            ingress: undefined,
            deployment: undefined,
            service: annotService,
          },
          labels: {
            deployment: undefined,
            ingress: labelIngress,
            service: undefined,
          },
        },
      }

      const instance: ConcreteContainerConfigData = {
        labels: fullInstance.labels,
        annotations: fullInstance.annotations,
      }

      const expected = generateUndefinedInstance()

      expected.annotations = {
        ...fullInstance.annotations,
        service: annotService,
      }

      expected.labels = {
        ...fullInstance.labels,
        ingress: labelIngress,
      }

      const actual = deployMapper.concreteConfigDtoToConcreteContainerConfigData(fullImage, instance, patch.config)

      expect(actual).toEqual(expected)
    })
  })

  it('toDto should return deployment information as well as audit, node and product', () => {
    const input: DeploymentWithNodeVersion = {
      id: 'deployment-id',
      prefix: 'deployment-prefix',
      note: 'deployment note',
      protected: false,
      status: DeploymentStatusEnum.inProgress,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'created-by',
      updatedBy: 'updated-by',
      deployedAt: null,
      deployedBy: null,
      node: {
        id: 'deployment-node-id',
        name: 'deployment node',
        type: NodeTypeEnum.docker,
      },
      version: {
        id: 'deployment-version-id',
        name: 'deployment version',
        type: VersionTypeEnum.rolling,
        project: {
          id: 'deployment-project-id',
          name: 'deployment project',
          type: ProjectTypeEnum.versionless,
        },
      },
      configId: 'deployment-config-id',
      versionId: 'deployment-version-id',
      nodeId: 'deployment-node-id',
      tries: 1,
    }

    const expected: DeploymentDto = {
      id: 'deployment-id',
      prefix: 'deployment-prefix',
      note: 'deployment note',
      protected: false,
      status: 'in-progress',
      deployedAt: null,
      audit: {
        createdAt: input.createdAt,
        updatedAt: input.updatedAt,
        createdBy: 'created-by',
        updatedBy: 'updated-by',
      },
      node: {
        id: 'deployment-node-id',
        name: 'deployment node',
        type: 'docker',
      },
      project: {
        id: 'deployment-project-id',
        name: 'deployment project',
        type: 'versionless',
      },
      version: {
        id: 'deployment-version-id',
        name: 'deployment version',
        type: 'rolling',
      },
    }

    const actual = deployMapper.toDto(input)

    expect(actual).toEqual(expected)
  })

  describe('commonConfigToAgentProto', () => {
    it('the function storageToImportContainer should add https by default if protocol is missing', () => {
      const config = deployMapper.commonConfigToAgentProto(
        <ConcreteContainerConfigData>{
          storageSet: true,
          storageId: 'test-1234',
          storageConfig: {
            path: 'test',
            bucket: 'test-bucket',
          },
        },
        <Storage>{ url: 'example.com', id: 'test-1234' },
      )
      const expected = <CommonContainerConfig>{
        importContainer: <ImportContainer>{
          command: 'sync s3:test-bucket /data/output',
          volume: 'test',
          environment: {
            RCLONE_CONFIG_S3_ENDPOINT: 'https://example.com',
          },
        },
      }
      expect(config).toMatchObject(expected)
    })

    it('the function storageToImportContainer should leave http prefix untouched', () => {
      const config = deployMapper.commonConfigToAgentProto(
        <ConcreteContainerConfigData>{
          storageSet: true,
          storageId: 'test-1234',
          storageConfig: {
            path: 'test',
            bucket: 'test-bucket',
          },
        },
        <Storage>{ url: 'http://example.com', id: 'test-1234' },
      )
      const expected = <CommonContainerConfig>{
        importContainer: <ImportContainer>{
          command: 'sync s3:test-bucket /data/output',
          volume: 'test',
          environment: {
            RCLONE_CONFIG_S3_ENDPOINT: 'http://example.com',
          },
        },
      }
      expect(config).toMatchObject(expected)
    })

    it('the function storageToImportContainer should add https prefix untouched', () => {
      const config = deployMapper.commonConfigToAgentProto(
        <ConcreteContainerConfigData>{
          storageSet: true,
          storageId: 'test-1234',
          storageConfig: {
            path: 'test',
            bucket: 'test-bucket',
          },
        },
        <Storage>{ url: 'https://example.com', id: 'test-1234' },
      )
      const expected = <CommonContainerConfig>{
        importContainer: <ImportContainer>{
          command: 'sync s3:test-bucket /data/output',
          volume: 'test',
          environment: {
            RCLONE_CONFIG_S3_ENDPOINT: 'https://example.com',
          },
        },
      }
      expect(config).toMatchObject(expected)
    })
  })

  describe('dagentConfigToAgentProto logConfig', () => {
    it('undefined logConfig should return no log driver', () => {
      const config = deployMapper.dagentConfigToAgentProto(<ConcreteContainerConfigData>{
        networks: [],
        networkMode: 'host',
        restartPolicy: 'always',
        dockerLabels: [],
      })
      const expected = <DagentContainerConfig>{
        networks: [],
        logConfig: null,
        networkMode: NetworkMode.HOST,
        restartPolicy: RestartPolicy.ALWAYS,
        labels: {},
        expectedState: null,
      }
      expect(config).toEqual(expected)
    })

    it('node default driver type should return no log driver', () => {
      const config = deployMapper.dagentConfigToAgentProto(<ConcreteContainerConfigData>{
        networks: [],
        networkMode: 'host',
        restartPolicy: 'always',
        dockerLabels: [],
        logConfig: {
          driver: 'nodeDefault',
        },
      })
      const expected = <DagentContainerConfig>{
        networks: [],
        logConfig: null,
        networkMode: NetworkMode.HOST,
        restartPolicy: RestartPolicy.ALWAYS,
        labels: {},
        expectedState: null,
      }
      expect(config).toEqual(expected)
    })

    it('none driver type should return none log driver', () => {
      const config = deployMapper.dagentConfigToAgentProto(<ConcreteContainerConfigData>{
        networks: [],
        networkMode: 'host',
        restartPolicy: 'always',
        dockerLabels: [],
        logConfig: {
          driver: 'none',
        },
      })
      const expected = <DagentContainerConfig>{
        networks: [],
        logConfig: {
          driver: DriverType.DRIVER_TYPE_NONE,
          options: {},
        },
        networkMode: NetworkMode.HOST,
        restartPolicy: RestartPolicy.ALWAYS,
        labels: {},
        expectedState: null,
      }
      expect(config).toEqual(expected)
    })
  })
})
