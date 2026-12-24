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

export namespace ResourceLease {
  export type PropertyKeys = 'ended' | 'leaseId' | 'package' | 'until';

  export type Links = {};

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'Ended'
     */
    readonly ended: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LeaseId'
     */
    readonly leaseId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'Package'
     */
    readonly package: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Until'
     */
    readonly until: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ResourceLease, ResourceLease.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ResourceLease.Props = keyof ResourceLease.Props,
  > = $Osdk.Instance<ResourceLease, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ResourceLease.Props = keyof ResourceLease.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ResourceLease extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ResourceLease';
  primaryKeyApiName: 'leaseId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ResourceLease.ObjectSet;
    props: ResourceLease.Props;
    linksType: ResourceLease.Links;
    strictProps: ResourceLease.StrictProps;
    requiredProps: 'leaseId';
    apiName: 'ResourceLease';
    description: 'Work of another node that runs, or ran, on this machine.';
    displayName: 'Resource Lease';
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
    primaryKeyApiName: 'leaseId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'Ended'
       */
      ended: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LeaseId'
       */
      leaseId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Package'
       */
      package: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Until'
       */
      until: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.ResourceLease';
    status: 'ACTIVE';
    titleProperty: 'leaseId';
    type: 'object';
    visibility: undefined;
  };
}

export const ResourceLease = {
  type: 'object',
  apiName: 'ResourceLease',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'leaseId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ResourceLease',
  },
} satisfies ResourceLease & { internalDoNotUseMetadata: { rid: string } } as ResourceLease;
