import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace HatarakuNode {
  export type PropertyKeys =
    | 'account'
    | 'blocked'
    | 'defaultCpuPercent'
    | 'defaultDays'
    | 'defaultDiskPercent'
    | 'defaultRamPercent'
    | 'defaultTransferGBMonth'
    | 'diskGB'
    | 'hostId'
    | 'hostSignal'
    | 'memoryMiB'
    | 'nodeDid'
    | 'region'
    | 'stopCosts'
    | 'stoppedAt'
    | 'taking'
    | 'tier'
    | 'vcpuMilli';

  export type Links = {};

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'Account'
     */
    readonly account: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Blocked'
     */
    readonly blocked: $PropType['string'][] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DefaultCpuPercent'
     */
    readonly defaultCpuPercent: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DefaultDays'
     */
    readonly defaultDays: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DefaultDiskPercent'
     */
    readonly defaultDiskPercent: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DefaultRamPercent'
     */
    readonly defaultRamPercent: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DefaultTransferGBMonth'
     */
    readonly defaultTransferGBMonth: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DiskGB'
     */
    readonly diskGB: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'HostId'
     */
    readonly hostId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'HostSignal'
     */
    readonly hostSignal: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'MemoryMiB'
     */
    readonly memoryMiB: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'NodeDid'
     */
    readonly nodeDid: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'Region'
     */
    readonly region: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StopCosts'
     */
    readonly stopCosts: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StoppedAt'
     */
    readonly stoppedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Taking'
     */
    readonly taking: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Tier'
     */
    readonly tier: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'VcpuMilli'
     */
    readonly vcpuMilli: $PropType['integer'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<HatarakuNode, HatarakuNode.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof HatarakuNode.Props = keyof HatarakuNode.Props,
  > = $Osdk.Instance<HatarakuNode, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof HatarakuNode.Props = keyof HatarakuNode.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface HatarakuNode extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'HatarakuNode';
  primaryKeyApiName: 'nodeDid';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: HatarakuNode.ObjectSet;
    props: HatarakuNode.Props;
    linksType: HatarakuNode.Links;
    strictProps: HatarakuNode.StrictProps;
    requiredProps: 'nodeDid';
    apiName: 'HatarakuNode';
    description: "The person's own node: its machine, whether it takes new work now, and why not.";
    displayName: 'Hataraku Node';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {};
    pluralDisplayName: '';
    primaryKeyApiName: 'nodeDid';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'Account'
       */
      account: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Blocked'
       */
      blocked: $PropertyDef<'string', 'nullable', 'array'>;
      /**
       *   property status: active
       *
       *   display name: 'DefaultCpuPercent'
       */
      defaultCpuPercent: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DefaultDays'
       */
      defaultDays: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DefaultDiskPercent'
       */
      defaultDiskPercent: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DefaultRamPercent'
       */
      defaultRamPercent: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DefaultTransferGBMonth'
       */
      defaultTransferGBMonth: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DiskGB'
       */
      diskGB: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HostId'
       */
      hostId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HostSignal'
       */
      hostSignal: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'MemoryMiB'
       */
      memoryMiB: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'NodeDid'
       */
      nodeDid: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Region'
       */
      region: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StopCosts'
       */
      stopCosts: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StoppedAt'
       */
      stoppedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Taking'
       */
      taking: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Tier'
       */
      tier: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'VcpuMilli'
       */
      vcpuMilli: $PropertyDef<'integer', 'nullable', 'single'>;
    };
    rid: 'ri.HatarakuNode';
    status: 'ACTIVE';
    titleProperty: 'nodeDid';
    type: 'object';
    visibility: undefined;
  };
}

export const HatarakuNode = {
  type: 'object',
  apiName: 'HatarakuNode',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'nodeDid',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.HatarakuNode',
  },
} satisfies HatarakuNode & { internalDoNotUseMetadata: { rid: string } } as HatarakuNode;
