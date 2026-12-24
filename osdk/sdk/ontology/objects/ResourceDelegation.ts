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

export namespace ResourceDelegation {
  export type PropertyKeys =
    | 'apps'
    | 'cpuPercent'
    | 'diskPercent'
    | 'issuedAt'
    | 'nodeDid'
    | 'ramPercent'
    | 'scope'
    | 'transferGBMonth'
    | 'transferLeftGB'
    | 'validUntil';

  export type Links = {};

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'Apps'
     */
    readonly apps: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CpuPercent'
     */
    readonly cpuPercent: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DiskPercent'
     */
    readonly diskPercent: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'IssuedAt'
     */
    readonly issuedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'NodeDid'
     */
    readonly nodeDid: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'RamPercent'
     */
    readonly ramPercent: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Scope'
     */
    readonly scope: $PropType['string'][] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TransferGBMonth'
     */
    readonly transferGBMonth: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TransferLeftGB'
     */
    readonly transferLeftGB: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidUntil'
     */
    readonly validUntil: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ResourceDelegation, ResourceDelegation.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ResourceDelegation.Props = keyof ResourceDelegation.Props,
  > = $Osdk.Instance<ResourceDelegation, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ResourceDelegation.Props = keyof ResourceDelegation.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ResourceDelegation extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ResourceDelegation';
  primaryKeyApiName: 'nodeDid';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ResourceDelegation.ObjectSet;
    props: ResourceDelegation.Props;
    linksType: ResourceDelegation.Links;
    strictProps: ResourceDelegation.StrictProps;
    requiredProps: 'nodeDid';
    apiName: 'ResourceDelegation';
    description: "What the owner's passkey signed for: how much, for which work, until when. Absent until the first signature.";
    displayName: 'Resource Delegation';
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
       *   display name: 'Apps'
       */
      apps: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CpuPercent'
       */
      cpuPercent: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DiskPercent'
       */
      diskPercent: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IssuedAt'
       */
      issuedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'NodeDid'
       */
      nodeDid: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RamPercent'
       */
      ramPercent: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Scope'
       */
      scope: $PropertyDef<'string', 'nullable', 'array'>;
      /**
       *   property status: active
       *
       *   display name: 'TransferGBMonth'
       */
      transferGBMonth: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TransferLeftGB'
       */
      transferLeftGB: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidUntil'
       */
      validUntil: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.ResourceDelegation';
    status: 'ACTIVE';
    titleProperty: 'nodeDid';
    type: 'object';
    visibility: undefined;
  };
}

export const ResourceDelegation = {
  type: 'object',
  apiName: 'ResourceDelegation',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'nodeDid',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ResourceDelegation',
  },
} satisfies ResourceDelegation & { internalDoNotUseMetadata: { rid: string } } as ResourceDelegation;
