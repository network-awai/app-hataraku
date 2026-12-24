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

export namespace ContributionStanding {
  export type PropertyKeys = 'gated' | 'graceDaysLeft' | 'needed' | 'nodeDid' | 'points' | 'remaining' | 'state';

  export type Links = {};

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'Gated'
     */
    readonly gated: $PropType['string'][] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GraceDaysLeft'
     */
    readonly graceDaysLeft: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Needed'
     */
    readonly needed: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'NodeDid'
     */
    readonly nodeDid: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'Points'
     */
    readonly points: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Remaining'
     */
    readonly remaining: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'State'
     */
    readonly state: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ContributionStanding, ContributionStanding.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ContributionStanding.Props = keyof ContributionStanding.Props,
  > = $Osdk.Instance<ContributionStanding, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ContributionStanding.Props = keyof ContributionStanding.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ContributionStanding extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ContributionStanding';
  primaryKeyApiName: 'nodeDid';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ContributionStanding.ObjectSet;
    props: ContributionStanding.Props;
    linksType: ContributionStanding.Links;
    strictProps: ContributionStanding.StrictProps;
    requiredProps: 'nodeDid';
    apiName: 'ContributionStanding';
    description: 'State of participation, points, distance to the floor and days of grace, as the node worked them out.';
    displayName: 'Contribution Standing';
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
       *   display name: 'Gated'
       */
      gated: $PropertyDef<'string', 'nullable', 'array'>;
      /**
       *   property status: active
       *
       *   display name: 'GraceDaysLeft'
       */
      graceDaysLeft: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Needed'
       */
      needed: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'NodeDid'
       */
      nodeDid: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Points'
       */
      points: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Remaining'
       */
      remaining: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'State'
       */
      state: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.ContributionStanding';
    status: 'ACTIVE';
    titleProperty: 'state';
    type: 'object';
    visibility: undefined;
  };
}

export const ContributionStanding = {
  type: 'object',
  apiName: 'ContributionStanding',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'nodeDid',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ContributionStanding',
  },
} satisfies ContributionStanding & { internalDoNotUseMetadata: { rid: string } } as ContributionStanding;
