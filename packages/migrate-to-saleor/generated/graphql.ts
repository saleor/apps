import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
type JSONValue = string | number | boolean | null | { [key: string]: JSONValue } | JSONValue[];
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  /**
   * The `Date` scalar type represents a Date
   * value as specified by
   * [iso8601](https://en.wikipedia.org/wiki/ISO_8601).
   */
  Date: { input: string; output: string; }
  /**
   * The `DateTime` scalar type represents a DateTime
   * value as specified by
   * [iso8601](https://en.wikipedia.org/wiki/ISO_8601).
   */
  DateTime: { input: string; output: string; }
  /** The `Day` scalar type represents number of days by integer value. */
  Day: { input: string; output: string; }
  /**
   * Custom Decimal implementation.
   *
   * Returns Decimal as a float in the API,
   * parses float to the Decimal on the way back.
   */
  Decimal: { input: number; output: number; }
  /**
   * The `GenericScalar` scalar type represents a generic
   * GraphQL scalar value that could be:
   * String, Boolean, Int, Float, List or Object.
   */
  GenericScalar: { input: JSONValue; output: JSONValue; }
  /** The `Hour` scalar type represents number of hours by integer value. */
  Hour: { input: number; output: number; }
  JSON: { input: JSONValue; output: JSONValue; }
  JSONString: { input: string; output: string; }
  /**
   * Metadata is a map of key-value pairs, both keys and values are `String`.
   *
   * Example:
   * ```
   * {
   *     "key1": "value1",
   *     "key2": "value2"
   * }
   * ```
   */
  Metadata: { input: Record<string, string>; output: Record<string, string>; }
  /** The `Minute` scalar type represents number of minutes by integer value. */
  Minute: { input: number; output: number; }
  /**
   * Nonnegative Decimal scalar implementation.
   *
   * Should be used in places where value must be nonnegative (0 or greater).
   */
  PositiveDecimal: { input: number; output: number; }
  /**
   * Positive Integer scalar implementation.
   *
   * Should be used in places where value must be positive (greater than 0).
   */
  PositiveInt: { input: number; output: number; }
  UUID: { input: string; output: string; }
  /** Variables of this type must be set to null in mutations. They will be replaced with a filename from a following multipart part containing a binary file. See: https://github.com/jaydenseric/graphql-multipart-request-spec. */
  Upload: { input: unknown; output: unknown; }
  WeightScalar: { input: number; output: number; }
  /** _Any value scalar as defined by Federation spec. */
  _Any: { input: unknown; output: unknown; }
};

/**
 * Determine the allocation strategy for the channel.
 *
 *     PRIORITIZE_SORTING_ORDER - allocate stocks according to the warehouses' order
 *     within the channel
 *
 *     PRIORITIZE_HIGH_STOCK - allocate stock in a warehouse with the most stock
 */
export type AllocationStrategyEnum =
  | 'PRIORITIZE_HIGH_STOCK'
  | 'PRIORITIZE_SORTING_ORDER';

/**
 * Represents an input for create of attribute.
 *
 * NOTE: Deprecated fields `filterableInStorefront`, `storefrontSearchPosition` and `availableInGrid` are not supported in bulk mutations: `attributeBulkCreate`, `attributeBulkUpdate`.
 */
export type AttributeCreateInput = {
  /**
   * Whether the attribute can be displayed in the admin product list.
   * @deprecated This flag is not used by Saleor. Keep the logic in the storefront or use `Attribute` metadata instead.
   */
  readonly availableInGrid?: InputMaybe<Scalars['Boolean']['input']>;
  /** The entity type which can be used as a reference. */
  readonly entityType?: InputMaybe<AttributeEntityTypeEnum>;
  /** External ID of this attribute. */
  readonly externalReference?: InputMaybe<Scalars['String']['input']>;
  /**
   * Whether the attribute can be filtered in dashboard.
   * @deprecated This flag is not used by Saleor. Keep the logic in the dashboard or use `Attribute` metadata instead.
   */
  readonly filterableInDashboard?: InputMaybe<Scalars['Boolean']['input']>;
  /**
   * Whether the attribute can be filtered in storefront.
   * @deprecated This flag is not used by Saleor. Keep the logic in the storefront or use `Attribute` metadata instead.
   */
  readonly filterableInStorefront?: InputMaybe<Scalars['Boolean']['input']>;
  /** The input type to use for entering attribute values in the dashboard. */
  readonly inputType?: InputMaybe<AttributeInputTypeEnum>;
  /** Whether the attribute is for variants only. */
  readonly isVariantOnly?: InputMaybe<Scalars['Boolean']['input']>;
  /**
   * Fields required to update the attribute metadata. Can be read by any API client authorized to read the object it's attached to.
   *
   * Warning: never store sensitive information, including financial data such as credit card details.
   *
   * Added in Saleor 3.23.
   */
  readonly metadata?: InputMaybe<ReadonlyArray<MetadataInput>>;
  /** Name of an attribute displayed in the interface. */
  readonly name: Scalars['String']['input'];
  /**
   * Fields required to update the attribute private metadata. Requires permissions to modify and to read the metadata of the object it's attached to.
   *
   * Warning: never store sensitive information, including financial data such as credit card details.
   *
   * Added in Saleor 3.23.
   */
  readonly privateMetadata?: InputMaybe<ReadonlyArray<MetadataInput>>;
  /**
   * Specifies reference types to narrow down the choices of reference objects. Applicable only for `REFERENCE` and `SINGLE_REFERENCE` attributes with `PRODUCT`, `PRODUCT_VARIANT` and `PAGE` entity types. Accepts `ProductType` IDs for `PRODUCT` and `PRODUCT_VARIANT` entity types, and `PageType` IDs for `PAGE` entity type. If omitted, all objects of the selected entity type are available as attribute values.
   *
   * A maximum of 100 reference types can be specified.
   */
  readonly referenceTypes?: InputMaybe<ReadonlyArray<Scalars['ID']['input']>>;
  /** Internal representation of an attribute name. */
  readonly slug?: InputMaybe<Scalars['String']['input']>;
  /**
   * The position of the attribute in the storefront navigation (0 by default).
   * @deprecated This flag is not used by Saleor. Keep the logic in the storefront or use `Attribute` metadata instead.
   */
  readonly storefrontSearchPosition?: InputMaybe<Scalars['Int']['input']>;
  /** The attribute type. */
  readonly type: AttributeTypeEnum;
  /** The unit of attribute values. */
  readonly unit?: InputMaybe<MeasurementUnitsEnum>;
  /** Whether the attribute requires values to be passed or not. */
  readonly valueRequired?: InputMaybe<Scalars['Boolean']['input']>;
  /** List of attribute's values. */
  readonly values?: InputMaybe<ReadonlyArray<AttributeValueCreateInput>>;
  /** Whether the attribute should be visible or not in storefront. */
  readonly visibleInStorefront?: InputMaybe<Scalars['Boolean']['input']>;
};

export type AttributeEntityTypeEnum =
  | 'CATEGORY'
  | 'COLLECTION'
  | 'PAGE'
  | 'PRODUCT'
  | 'PRODUCT_VARIANT';

export type AttributeErrorCode =
  | 'ALREADY_EXISTS'
  | 'GRAPHQL_ERROR'
  | 'INVALID'
  | 'NOT_FOUND'
  | 'REQUIRED'
  | 'UNIQUE';

export type AttributeInputTypeEnum =
  | 'BOOLEAN'
  | 'DATE'
  | 'DATE_TIME'
  | 'DROPDOWN'
  | 'FILE'
  | 'MULTISELECT'
  | 'NUMERIC'
  | 'PLAIN_TEXT'
  | 'REFERENCE'
  | 'RICH_TEXT'
  | 'SINGLE_REFERENCE'
  | 'SWATCH';

export type AttributeTypeEnum =
  | 'CUSTOMER_TYPE'
  | 'PAGE_TYPE'
  | 'PRODUCT_TYPE';

export type AttributeValueCreateInput = {
  /** File content type. */
  readonly contentType?: InputMaybe<Scalars['String']['input']>;
  /** External ID of this attribute value. */
  readonly externalReference?: InputMaybe<Scalars['String']['input']>;
  /** URL of the file attribute. Every time, a new value is created. */
  readonly fileUrl?: InputMaybe<Scalars['String']['input']>;
  /** Name of a value displayed in the interface. */
  readonly name: Scalars['String']['input'];
  /**
   * Represents the text of the attribute value, plain text without formatting.
   * @deprecated The plain text attribute hasn't got predefined value, so can be specified only from instance that supports the given attribute.
   */
  readonly plainText?: InputMaybe<Scalars['String']['input']>;
  /**
   * Represents the text of the attribute value, includes formatting.
   *
   * Rich text format. For reference see https://editorjs.io/
   * @deprecated The rich text attribute hasn't got predefined value, so can be specified only from instance that supports the given attribute.
   */
  readonly richText?: InputMaybe<Scalars['JSONString']['input']>;
  /** Represent value of the attribute value (e.g. color values for swatch attributes). */
  readonly value?: InputMaybe<Scalars['String']['input']>;
};

export type AttributeValueInput = {
  /** Represents the boolean value of the attribute value. */
  readonly boolean?: InputMaybe<Scalars['Boolean']['input']>;
  /** File content type. */
  readonly contentType?: InputMaybe<Scalars['String']['input']>;
  /** Represents the date value of the attribute value. */
  readonly date?: InputMaybe<Scalars['Date']['input']>;
  /** Represents the date/time value of the attribute value. */
  readonly dateTime?: InputMaybe<Scalars['DateTime']['input']>;
  /** Attribute value ID or external reference. */
  readonly dropdown?: InputMaybe<AttributeValueSelectableTypeInput>;
  /** External ID of this attribute. */
  readonly externalReference?: InputMaybe<Scalars['String']['input']>;
  /** URL of the file attribute. Every time, a new value is created. */
  readonly file?: InputMaybe<Scalars['String']['input']>;
  /** ID of the selected attribute. */
  readonly id?: InputMaybe<Scalars['ID']['input']>;
  /** List of attribute value IDs or external references. */
  readonly multiselect?: InputMaybe<ReadonlyArray<AttributeValueSelectableTypeInput>>;
  /** Numeric value of an attribute. */
  readonly numeric?: InputMaybe<Scalars['String']['input']>;
  /** Plain text content. */
  readonly plainText?: InputMaybe<Scalars['String']['input']>;
  /** ID of the referenced entity for single reference attribute. */
  readonly reference?: InputMaybe<Scalars['ID']['input']>;
  /** List of entity IDs that will be used as references. */
  readonly references?: InputMaybe<ReadonlyArray<Scalars['ID']['input']>>;
  /** Text content in JSON format. */
  readonly richText?: InputMaybe<Scalars['JSONString']['input']>;
  /** Attribute value ID or external reference. */
  readonly swatch?: InputMaybe<AttributeValueSelectableTypeInput>;
  /**
   * The value or slug of an attribute to resolve. If the passed value is non-existent, it will be created.
   * @deprecated Field no longer supported
   */
  readonly values?: InputMaybe<ReadonlyArray<Scalars['String']['input']>>;
};

/**
 * Represents attribute value.
 * 1. If ID is provided, then attribute value will be resolved by ID.
 * 2. If externalReference is provided, then attribute value will be resolved by external reference.
 * 3. If value is provided, then attribute value will be resolved by value. If this attribute value doesn't exist, then it will be created.
 * 4. If externalReference and value is provided then new attribute value will be created.
 */
export type AttributeValueSelectableTypeInput = {
  /** External reference of an attribute value. */
  readonly externalReference?: InputMaybe<Scalars['String']['input']>;
  /** ID of an attribute value. */
  readonly id?: InputMaybe<Scalars['ID']['input']>;
  /** The value or slug of an attribute to resolve. If the passed value is non-existent, it will be created. */
  readonly value?: InputMaybe<Scalars['String']['input']>;
};

export type BulkAttributeValueInput = {
  /** The boolean value of an attribute to resolve. If the passed value is non-existent, it will be created. */
  readonly boolean?: InputMaybe<Scalars['Boolean']['input']>;
  /** File content type. */
  readonly contentType?: InputMaybe<Scalars['String']['input']>;
  /** Represents the date value of the attribute value. */
  readonly date?: InputMaybe<Scalars['Date']['input']>;
  /** Represents the date/time value of the attribute value. */
  readonly dateTime?: InputMaybe<Scalars['DateTime']['input']>;
  /** Attribute value ID. */
  readonly dropdown?: InputMaybe<AttributeValueSelectableTypeInput>;
  /** External ID of this attribute. */
  readonly externalReference?: InputMaybe<Scalars['String']['input']>;
  /** URL of the file attribute. Every time, a new value is created. */
  readonly file?: InputMaybe<Scalars['String']['input']>;
  /** ID of the selected attribute. */
  readonly id?: InputMaybe<Scalars['ID']['input']>;
  /** List of attribute value IDs. */
  readonly multiselect?: InputMaybe<ReadonlyArray<AttributeValueSelectableTypeInput>>;
  /** Numeric value of an attribute. */
  readonly numeric?: InputMaybe<Scalars['String']['input']>;
  /** Plain text content. */
  readonly plainText?: InputMaybe<Scalars['String']['input']>;
  /** ID of the referenced entity for single reference attribute. */
  readonly reference?: InputMaybe<Scalars['ID']['input']>;
  /** List of entity IDs that will be used as references. */
  readonly references?: InputMaybe<ReadonlyArray<Scalars['ID']['input']>>;
  /** Text content in JSON format. */
  readonly richText?: InputMaybe<Scalars['JSONString']['input']>;
  /** Attribute value ID. */
  readonly swatch?: InputMaybe<AttributeValueSelectableTypeInput>;
  /**
   * The value or slug of an attribute to resolve. If the passed value is non-existent, it will be created.
   * @deprecated Field no longer supported
   */
  readonly values?: InputMaybe<ReadonlyArray<Scalars['String']['input']>>;
};

export type CategoryInput = {
  /** Background image file. */
  readonly backgroundImage?: InputMaybe<Scalars['Upload']['input']>;
  /** Alt text for a product media. */
  readonly backgroundImageAlt?: InputMaybe<Scalars['String']['input']>;
  /**
   * Category description.
   *
   * Rich text format. For reference see https://editorjs.io/
   */
  readonly description?: InputMaybe<Scalars['JSONString']['input']>;
  /**
   * External ID of this category.
   *
   * Added in Saleor 3.23.
   */
  readonly externalReference?: InputMaybe<Scalars['String']['input']>;
  /**
   * Full description of the category. Pass null to clear it. Omit to preserve the current value on update.
   *
   * Rich text format. For reference see https://editorjs.io/
   *
   * Added in Saleor 3.23.
   */
  readonly fullDescription?: InputMaybe<Scalars['JSONString']['input']>;
  /**
   * Fields required to update the category metadata. Can be read by any API client authorized to read the object it's attached to.
   *
   * Warning: never store sensitive information, including financial data such as credit card details.
   */
  readonly metadata?: InputMaybe<ReadonlyArray<MetadataInput>>;
  /** Category name. */
  readonly name?: InputMaybe<Scalars['String']['input']>;
  /**
   * Fields required to update the category private metadata. Requires permissions to modify and to read the metadata of the object it's attached to.
   *
   * Warning: never store sensitive information, including financial data such as credit card details.
   */
  readonly privateMetadata?: InputMaybe<ReadonlyArray<MetadataInput>>;
  /** Search engine optimization fields. */
  readonly seo?: InputMaybe<SeoInput>;
  /** Category slug. */
  readonly slug?: InputMaybe<Scalars['String']['input']>;
};

export type ChannelCreateInput = {
  /** List of shipping zones to assign to the channel. */
  readonly addShippingZones?: InputMaybe<ReadonlyArray<Scalars['ID']['input']>>;
  /** List of warehouses to assign to the channel. */
  readonly addWarehouses?: InputMaybe<ReadonlyArray<Scalars['ID']['input']>>;
  /** The channel checkout settings */
  readonly checkoutSettings?: InputMaybe<CheckoutSettingsInput>;
  /** Currency of the channel. */
  readonly currencyCode: Scalars['String']['input'];
  /** Default country for the channel. Default country can be used in checkout to determine the stock quantities or calculate taxes when the country was not explicitly provided. */
  readonly defaultCountry: CountryCode;
  /** Determine if channel will be set active or not. */
  readonly isActive?: InputMaybe<Scalars['Boolean']['input']>;
  /**
   * Channel public metadata. Can be read by any API client authorized to read the object it's attached to.
   *
   * Warning: never store sensitive information, including financial data such as credit card details.
   */
  readonly metadata?: InputMaybe<ReadonlyArray<MetadataInput>>;
  /** Name of the channel. */
  readonly name: Scalars['String']['input'];
  /** The channel order settings */
  readonly orderSettings?: InputMaybe<OrderSettingsInput>;
  /** The channel payment settings */
  readonly paymentSettings?: InputMaybe<PaymentSettingsInput>;
  /**
   * Channel private metadata. Requires permissions to modify and to read the metadata of the object it's attached to.
   *
   * Warning: never store sensitive information, including financial data such as credit card details.
   */
  readonly privateMetadata?: InputMaybe<ReadonlyArray<MetadataInput>>;
  /** Slug of the channel. */
  readonly slug: Scalars['String']['input'];
  /** The channel stock settings. */
  readonly stockSettings?: InputMaybe<StockSettingsInput>;
};

export type ChannelErrorCode =
  | 'ALREADY_EXISTS'
  | 'CHANNELS_CURRENCY_MUST_BE_THE_SAME'
  | 'CHANNEL_WITH_ORDERS'
  | 'DUPLICATED_INPUT_ITEM'
  | 'GRAPHQL_ERROR'
  | 'INVALID'
  | 'NOT_FOUND'
  | 'REQUIRED'
  | 'UNIQUE';

export type CheckoutAutoCompleteInput = {
  /** Specifies the earliest date on which fully paid checkouts can begin to be automatically completed. Fully paid checkouts dated before this cut-off will not be automatically completed. Must be less than the threshold of the oldest modified checkout eligible for automatic completion. Default is current date time. */
  readonly cutOffDate?: InputMaybe<Scalars['DateTime']['input']>;
  /** The time in minutes after which the fully paid checkout will be automatically completed. Default is 30. Set to 0 for immediate completion. Should be less than the threshold for the oldest modified checkout eligible for automatic completion. */
  readonly delay?: InputMaybe<Scalars['Minute']['input']>;
  /** Default `false`. Determines if the paid checkouts should be automatically completed. This setting applies only to checkouts where payment was processed through transactions.When enabled, the checkout will be automatically completed once the checkout `charge_status` reaches `FULL`. This occurs when the total sum of charged and authorized transaction amounts equals or exceeds the checkout's total amount. */
  readonly enabled: Scalars['Boolean']['input'];
};

export type CheckoutSettingsInput = {
  /**
   * Default to `true`. Determines whether gift cards can be attached to a Checkout via `addPromoCode` mutation. Usage of this mutation with gift cards is deprecated.
   *
   * Added in Saleor 3.23.
   */
  readonly allowLegacyGiftCardUse?: InputMaybe<Scalars['Boolean']['input']>;
  /** Settings for automatic completion of fully paid checkouts. */
  readonly automaticCompletion?: InputMaybe<CheckoutAutoCompleteInput>;
  /**
   * Default `false`. Determines if the paid checkouts should be automatically completed. This setting applies only to checkouts where payment was processed through transactions.When enabled, the checkout will be automatically completed once the checkout `authorize_status` reaches `FULL`. This occurs when the total sum of charged and authorized transaction amounts equals or exceeds the checkout's total amount.
   * @deprecated Use `automatic_completion` instead.
   */
  readonly automaticallyCompleteFullyPaidCheckouts?: InputMaybe<Scalars['Boolean']['input']>;
  /**
   * Default `true`. Determines if the checkout mutations should use legacy error flow. In legacy flow, all mutations can raise an exception unrelated to the requested action - (e.g. out-of-stock exception when updating checkoutShippingAddress.) If `false`, the errors will be aggregated in `checkout.problems` field. Some of the `problems` can block the finalizing checkout process. The legacy flow will be removed in Saleor 4.0. The flow with `checkout.problems` will be the default one.
   * @deprecated Field no longer supported
   */
  readonly useLegacyErrorFlow?: InputMaybe<Scalars['Boolean']['input']>;
};

/**
 * Represents country codes defined by the ISO 3166-1 alpha-2 standard.
 *
 * The `EU` value is DEPRECATED and will be removed in Saleor 3.21.
 */
export type CountryCode =
  /** Andorra */
  | 'AD'
  /** United Arab Emirates */
  | 'AE'
  /** Afghanistan */
  | 'AF'
  /** Antigua and Barbuda */
  | 'AG'
  /** Anguilla */
  | 'AI'
  /** Albania */
  | 'AL'
  /** Armenia */
  | 'AM'
  /** Angola */
  | 'AO'
  /** Antarctica */
  | 'AQ'
  /** Argentina */
  | 'AR'
  /** American Samoa */
  | 'AS'
  /** Austria */
  | 'AT'
  /** Australia */
  | 'AU'
  /** Aruba */
  | 'AW'
  /** Åland Islands */
  | 'AX'
  /** Azerbaijan */
  | 'AZ'
  /** Bosnia and Herzegovina */
  | 'BA'
  /** Barbados */
  | 'BB'
  /** Bangladesh */
  | 'BD'
  /** Belgium */
  | 'BE'
  /** Burkina Faso */
  | 'BF'
  /** Bulgaria */
  | 'BG'
  /** Bahrain */
  | 'BH'
  /** Burundi */
  | 'BI'
  /** Benin */
  | 'BJ'
  /** Saint Barthélemy */
  | 'BL'
  /** Bermuda */
  | 'BM'
  /** Brunei */
  | 'BN'
  /** Bolivia */
  | 'BO'
  /** Bonaire, Sint Eustatius and Saba */
  | 'BQ'
  /** Brazil */
  | 'BR'
  /** Bahamas */
  | 'BS'
  /** Bhutan */
  | 'BT'
  /** Bouvet Island */
  | 'BV'
  /** Botswana */
  | 'BW'
  /** Belarus */
  | 'BY'
  /** Belize */
  | 'BZ'
  /** Canada */
  | 'CA'
  /** Cocos (Keeling) Islands */
  | 'CC'
  /** Congo (the Democratic Republic of the) */
  | 'CD'
  /** Central African Republic */
  | 'CF'
  /** Congo */
  | 'CG'
  /** Switzerland */
  | 'CH'
  /** Côte d'Ivoire */
  | 'CI'
  /** Cook Islands */
  | 'CK'
  /** Chile */
  | 'CL'
  /** Cameroon */
  | 'CM'
  /** China */
  | 'CN'
  /** Colombia */
  | 'CO'
  /** Costa Rica */
  | 'CR'
  /** Cuba */
  | 'CU'
  /** Cabo Verde */
  | 'CV'
  /** Curaçao */
  | 'CW'
  /** Christmas Island */
  | 'CX'
  /** Cyprus */
  | 'CY'
  /** Czechia */
  | 'CZ'
  /** Germany */
  | 'DE'
  /** Djibouti */
  | 'DJ'
  /** Denmark */
  | 'DK'
  /** Dominica */
  | 'DM'
  /** Dominican Republic */
  | 'DO'
  /** Algeria */
  | 'DZ'
  /** Ecuador */
  | 'EC'
  /** Estonia */
  | 'EE'
  /** Egypt */
  | 'EG'
  /** Western Sahara */
  | 'EH'
  /** Eritrea */
  | 'ER'
  /** Spain */
  | 'ES'
  /** Ethiopia */
  | 'ET'
  /** European Union */
  | 'EU'
  /** Finland */
  | 'FI'
  /** Fiji */
  | 'FJ'
  /** Falkland Islands (Malvinas) */
  | 'FK'
  /** Micronesia */
  | 'FM'
  /** Faroe Islands */
  | 'FO'
  /** France */
  | 'FR'
  /** Gabon */
  | 'GA'
  /** United Kingdom */
  | 'GB'
  /** Grenada */
  | 'GD'
  /** Georgia */
  | 'GE'
  /** French Guiana */
  | 'GF'
  /** Guernsey */
  | 'GG'
  /** Ghana */
  | 'GH'
  /** Gibraltar */
  | 'GI'
  /** Greenland */
  | 'GL'
  /** Gambia */
  | 'GM'
  /** Guinea */
  | 'GN'
  /** Guadeloupe */
  | 'GP'
  /** Equatorial Guinea */
  | 'GQ'
  /** Greece */
  | 'GR'
  /** South Georgia and the South Sandwich Islands */
  | 'GS'
  /** Guatemala */
  | 'GT'
  /** Guam */
  | 'GU'
  /** Guinea-Bissau */
  | 'GW'
  /** Guyana */
  | 'GY'
  /** Hong Kong */
  | 'HK'
  /** Heard Island and McDonald Islands */
  | 'HM'
  /** Honduras */
  | 'HN'
  /** Croatia */
  | 'HR'
  /** Haiti */
  | 'HT'
  /** Hungary */
  | 'HU'
  /** Indonesia */
  | 'ID'
  /** Ireland */
  | 'IE'
  /** Israel */
  | 'IL'
  /** Isle of Man */
  | 'IM'
  /** India */
  | 'IN'
  /** British Indian Ocean Territory */
  | 'IO'
  /** Iraq */
  | 'IQ'
  /** Iran */
  | 'IR'
  /** Iceland */
  | 'IS'
  /** Italy */
  | 'IT'
  /** Jersey */
  | 'JE'
  /** Jamaica */
  | 'JM'
  /** Jordan */
  | 'JO'
  /** Japan */
  | 'JP'
  /** Kenya */
  | 'KE'
  /** Kyrgyzstan */
  | 'KG'
  /** Cambodia */
  | 'KH'
  /** Kiribati */
  | 'KI'
  /** Comoros */
  | 'KM'
  /** Saint Kitts and Nevis */
  | 'KN'
  /** North Korea */
  | 'KP'
  /** South Korea */
  | 'KR'
  /** Kuwait */
  | 'KW'
  /** Cayman Islands */
  | 'KY'
  /** Kazakhstan */
  | 'KZ'
  /** Laos */
  | 'LA'
  /** Lebanon */
  | 'LB'
  /** Saint Lucia */
  | 'LC'
  /** Liechtenstein */
  | 'LI'
  /** Sri Lanka */
  | 'LK'
  /** Liberia */
  | 'LR'
  /** Lesotho */
  | 'LS'
  /** Lithuania */
  | 'LT'
  /** Luxembourg */
  | 'LU'
  /** Latvia */
  | 'LV'
  /** Libya */
  | 'LY'
  /** Morocco */
  | 'MA'
  /** Monaco */
  | 'MC'
  /** Moldova */
  | 'MD'
  /** Montenegro */
  | 'ME'
  /** Saint Martin (French part) */
  | 'MF'
  /** Madagascar */
  | 'MG'
  /** Marshall Islands */
  | 'MH'
  /** North Macedonia */
  | 'MK'
  /** Mali */
  | 'ML'
  /** Myanmar */
  | 'MM'
  /** Mongolia */
  | 'MN'
  /** Macao */
  | 'MO'
  /** Northern Mariana Islands */
  | 'MP'
  /** Martinique */
  | 'MQ'
  /** Mauritania */
  | 'MR'
  /** Montserrat */
  | 'MS'
  /** Malta */
  | 'MT'
  /** Mauritius */
  | 'MU'
  /** Maldives */
  | 'MV'
  /** Malawi */
  | 'MW'
  /** Mexico */
  | 'MX'
  /** Malaysia */
  | 'MY'
  /** Mozambique */
  | 'MZ'
  /** Namibia */
  | 'NA'
  /** New Caledonia */
  | 'NC'
  /** Niger */
  | 'NE'
  /** Norfolk Island */
  | 'NF'
  /** Nigeria */
  | 'NG'
  /** Nicaragua */
  | 'NI'
  /** Netherlands */
  | 'NL'
  /** Norway */
  | 'NO'
  /** Nepal */
  | 'NP'
  /** Nauru */
  | 'NR'
  /** Niue */
  | 'NU'
  /** New Zealand */
  | 'NZ'
  /** Oman */
  | 'OM'
  /** Panama */
  | 'PA'
  /** Peru */
  | 'PE'
  /** French Polynesia */
  | 'PF'
  /** Papua New Guinea */
  | 'PG'
  /** Philippines */
  | 'PH'
  /** Pakistan */
  | 'PK'
  /** Poland */
  | 'PL'
  /** Saint Pierre and Miquelon */
  | 'PM'
  /** Pitcairn */
  | 'PN'
  /** Puerto Rico */
  | 'PR'
  /** Palestine, State of */
  | 'PS'
  /** Portugal */
  | 'PT'
  /** Palau */
  | 'PW'
  /** Paraguay */
  | 'PY'
  /** Qatar */
  | 'QA'
  /** Réunion */
  | 'RE'
  /** Romania */
  | 'RO'
  /** Serbia */
  | 'RS'
  /** Russia */
  | 'RU'
  /** Rwanda */
  | 'RW'
  /** Saudi Arabia */
  | 'SA'
  /** Solomon Islands */
  | 'SB'
  /** Seychelles */
  | 'SC'
  /** Sudan */
  | 'SD'
  /** Sweden */
  | 'SE'
  /** Singapore */
  | 'SG'
  /** Saint Helena, Ascension and Tristan da Cunha */
  | 'SH'
  /** Slovenia */
  | 'SI'
  /** Svalbard and Jan Mayen */
  | 'SJ'
  /** Slovakia */
  | 'SK'
  /** Sierra Leone */
  | 'SL'
  /** San Marino */
  | 'SM'
  /** Senegal */
  | 'SN'
  /** Somalia */
  | 'SO'
  /** Suriname */
  | 'SR'
  /** South Sudan */
  | 'SS'
  /** Sao Tome and Principe */
  | 'ST'
  /** El Salvador */
  | 'SV'
  /** Sint Maarten (Dutch part) */
  | 'SX'
  /** Syria */
  | 'SY'
  /** Eswatini */
  | 'SZ'
  /** Turks and Caicos Islands */
  | 'TC'
  /** Chad */
  | 'TD'
  /** French Southern Territories */
  | 'TF'
  /** Togo */
  | 'TG'
  /** Thailand */
  | 'TH'
  /** Tajikistan */
  | 'TJ'
  /** Tokelau */
  | 'TK'
  /** Timor-Leste */
  | 'TL'
  /** Turkmenistan */
  | 'TM'
  /** Tunisia */
  | 'TN'
  /** Tonga */
  | 'TO'
  /** Türkiye */
  | 'TR'
  /** Trinidad and Tobago */
  | 'TT'
  /** Tuvalu */
  | 'TV'
  /** Taiwan */
  | 'TW'
  /** Tanzania */
  | 'TZ'
  /** Ukraine */
  | 'UA'
  /** Uganda */
  | 'UG'
  /** United States Minor Outlying Islands */
  | 'UM'
  /** United States of America */
  | 'US'
  /** Uruguay */
  | 'UY'
  /** Uzbekistan */
  | 'UZ'
  /** Holy See */
  | 'VA'
  /** Saint Vincent and the Grenadines */
  | 'VC'
  /** Venezuela */
  | 'VE'
  /** Virgin Islands (British) */
  | 'VG'
  /** Virgin Islands (U.S.) */
  | 'VI'
  /** Vietnam */
  | 'VN'
  /** Vanuatu */
  | 'VU'
  /** Wallis and Futuna */
  | 'WF'
  /** Samoa */
  | 'WS'
  /** Kosovo */
  | 'XK'
  /** Yemen */
  | 'YE'
  /** Mayotte */
  | 'YT'
  /** South Africa */
  | 'ZA'
  /** Zambia */
  | 'ZM'
  /** Zimbabwe */
  | 'ZW';

/**
 * Determine the mark as paid strategy for the channel.
 *
 *     TRANSACTION_FLOW - new orders marked as paid will receive a
 *     `TransactionItem` object, that will cover the `order.total`.
 *
 *     PAYMENT_FLOW - new orders marked as paid will receive a
 *     `Payment` object, that will cover the `order.total`.
 */
export type MarkAsPaidStrategyEnum =
  | 'PAYMENT_FLOW'
  | 'TRANSACTION_FLOW';

export type MeasurementUnitsEnum =
  | 'ACRE_FT'
  | 'ACRE_IN'
  | 'CM'
  | 'CUBIC_CENTIMETER'
  | 'CUBIC_DECIMETER'
  | 'CUBIC_FOOT'
  | 'CUBIC_INCH'
  | 'CUBIC_METER'
  | 'CUBIC_MILLIMETER'
  | 'CUBIC_YARD'
  | 'DM'
  | 'FL_OZ'
  | 'FT'
  | 'G'
  | 'INCH'
  | 'KG'
  | 'KM'
  | 'LB'
  | 'LITER'
  | 'M'
  | 'MM'
  | 'OZ'
  | 'PINT'
  | 'QT'
  | 'SQ_CM'
  | 'SQ_DM'
  | 'SQ_FT'
  | 'SQ_INCH'
  | 'SQ_KM'
  | 'SQ_M'
  | 'SQ_MM'
  | 'SQ_YD'
  | 'TONNE'
  | 'YD';

export type MediaInput = {
  /** Alt text for a product media. */
  readonly alt?: InputMaybe<Scalars['String']['input']>;
  /** Represents an image file in a multipart request. */
  readonly image?: InputMaybe<Scalars['Upload']['input']>;
  /** Represents an URL to an external media. */
  readonly mediaUrl?: InputMaybe<Scalars['String']['input']>;
};

export type MetadataInput = {
  /** Key of a metadata item. */
  readonly key: Scalars['String']['input'];
  /** Value of a metadata item. */
  readonly value: Scalars['String']['input'];
};

export type OrderSettingsInput = {
  /** Determine if it is possible to place unpaid order by calling `checkoutComplete` mutation. */
  readonly allowUnpaidOrders?: InputMaybe<Scalars['Boolean']['input']>;
  /** When disabled, all new orders from checkout will be marked as unconfirmed. When enabled orders from checkout will become unfulfilled immediately. By default set to True */
  readonly automaticallyConfirmAllNewOrders?: InputMaybe<Scalars['Boolean']['input']>;
  /** When enabled, all non-shippable gift card orders will be fulfilled automatically. By default set to True. */
  readonly automaticallyFulfillNonShippableGiftCard?: InputMaybe<Scalars['Boolean']['input']>;
  /** The time in days after expired orders will be deleted.Allowed range is from 1 to 120. */
  readonly deleteExpiredOrdersAfter?: InputMaybe<Scalars['Day']['input']>;
  /**
   * Time in hours after which the draft order line price will be refreshed. Default value is 24 hours. Enter 0 or null to disable.
   *
   * Note: this API is currently in Feature Preview and can be subject to changes at later point.
   */
  readonly draftOrderLinePriceFreezePeriod?: InputMaybe<Scalars['Hour']['input']>;
  /** Expiration time in minutes. Default null - means do not expire any orders. Enter 0 or null to disable. */
  readonly expireOrdersAfter?: InputMaybe<Scalars['Minute']['input']>;
  /**
   * Specify whether a coupon applied to draft orders will count toward voucher usage.
   *
   * Warning:  when switching this setting from `false` to `true`, the vouchers will be disconnected from all draft orders.
   *
   * Note: this API is currently in Feature Preview and can be subject to changes at later point.
   */
  readonly includeDraftOrderInVoucherUsage?: InputMaybe<Scalars['Boolean']['input']>;
  /**
   * Determine what strategy will be used to mark the order as paid. Based on the chosen option, the proper object will be created and attached to the order when it's manually marked as paid.
   * `PAYMENT_FLOW` - [default option] creates the `Payment` object.
   * `TRANSACTION_FLOW` - creates the `TransactionItem` object.
   */
  readonly markAsPaidStrategy?: InputMaybe<MarkAsPaidStrategyEnum>;
  /**
   * This flag only affects orders created from checkout and applies specifically to vouchers of the types: `SPECIFIC_PRODUCT` and `ENTIRE_ORDER` with `applyOncePerOrder` enabled.
   * - When legacy propagation is enabled, discounts from these vouchers are represented as `OrderDiscount` objects, attached to the order and returned in the `Order.discounts` field. Additionally, percentage-based vouchers are converted to fixed-value discounts.
   * - When legacy propagation is disabled, discounts are represented as `OrderLineDiscount` objects, attached to individual lines and returned in the `OrderLine.discounts` field. In this case, percentage-based vouchers retain their original type.
   * In future releases, `OrderLineDiscount` will become the default behavior, and this flag will be deprecated and removed.
   */
  readonly useLegacyLineDiscountPropagation?: InputMaybe<Scalars['Boolean']['input']>;
};

export type PaymentSettingsInput = {
  /** Specifies the earliest date on which funds for expired checkouts can begin to be released. Expired checkouts dated before this cut-off will not have their funds released. Additionally, no funds will be released for checkouts that are more than one year old, regardless of the cut-off date. */
  readonly checkoutReleaseFundsCutOffDate?: InputMaybe<Scalars['DateTime']['input']>;
  /** The time in hours after which funds for expired checkouts will be released. */
  readonly checkoutTtlBeforeReleasingFunds?: InputMaybe<Scalars['Hour']['input']>;
  /** Determine the transaction flow strategy to be used. Include the selected option in the payload sent to the payment app, as a requested action for the transaction. */
  readonly defaultTransactionFlowStrategy?: InputMaybe<TransactionFlowStrategyEnum>;
  /** Determine if the funds for expired checkouts should be released automatically. */
  readonly releaseFundsForExpiredCheckouts?: InputMaybe<Scalars['Boolean']['input']>;
};

/**
 * Preorder settings for a product variant.
 *
 * DEPRECATED: Preorder is deprecated and will be removed. Model pre-sales with regular stock instead: create the planned quantity in a warehouse, or set `trackInventory` to false to sell without a stock limit.
 */
export type PreorderSettingsInput = {
  /**
   * The end date for preorder.
   * @deprecated Preorder is deprecated and will be removed. Model pre-sales with regular stock instead: create the planned quantity in a warehouse, or set `trackInventory` to false to sell without a stock limit.
   */
  readonly endDate?: InputMaybe<Scalars['DateTime']['input']>;
  /**
   * The global threshold for preorder variant.
   * @deprecated Preorder is deprecated and will be removed. Model pre-sales with regular stock instead: create the planned quantity in a warehouse, or set `trackInventory` to false to sell without a stock limit.
   */
  readonly globalThreshold?: InputMaybe<Scalars['Int']['input']>;
};

export type ProductBulkCreateErrorCode =
  | 'ATTRIBUTE_ALREADY_ASSIGNED'
  | 'ATTRIBUTE_CANNOT_BE_ASSIGNED'
  | 'ATTRIBUTE_VARIANTS_DISABLED'
  | 'BLANK'
  | 'DUPLICATED_INPUT_ITEM'
  | 'FILE_SIZE_LIMIT_EXCEEDED'
  | 'GRAPHQL_ERROR'
  | 'INVALID'
  | 'INVALID_PRICE'
  | 'MAX_LENGTH'
  | 'NOT_FOUND'
  | 'PRODUCT_NOT_ASSIGNED_TO_CHANNEL'
  | 'PRODUCT_WITHOUT_CATEGORY'
  | 'REQUIRED'
  | 'UNIQUE'
  | 'UNSUPPORTED_MEDIA_PROVIDER';

export type ProductBulkCreateInput = {
  /** List of attributes. */
  readonly attributes?: InputMaybe<ReadonlyArray<AttributeValueInput>>;
  /** ID of the product's category. */
  readonly category?: InputMaybe<Scalars['ID']['input']>;
  /** List of channels in which the product is available. */
  readonly channelListings?: InputMaybe<ReadonlyArray<ProductChannelListingCreateInput>>;
  /**
   * Determine if taxes are being charged for the product.
   * @deprecated Use `Channel.taxConfiguration` to configure whether tax collection is enabled.
   */
  readonly chargeTaxes?: InputMaybe<Scalars['Boolean']['input']>;
  /** List of IDs of collections that the product belongs to. */
  readonly collections?: InputMaybe<ReadonlyArray<Scalars['ID']['input']>>;
  /**
   * Product description.
   *
   * Rich text format. For reference see https://editorjs.io/
   */
  readonly description?: InputMaybe<Scalars['JSONString']['input']>;
  /** External ID of this product. */
  readonly externalReference?: InputMaybe<Scalars['String']['input']>;
  /** List of media inputs associated with the product. */
  readonly media?: InputMaybe<ReadonlyArray<MediaInput>>;
  /**
   * Fields required to update the product metadata. Can be read by any API client authorized to read the object it's attached to.
   *
   * Warning: never store sensitive information, including financial data such as credit card details.
   */
  readonly metadata?: InputMaybe<ReadonlyArray<MetadataInput>>;
  /** Product name. */
  readonly name?: InputMaybe<Scalars['String']['input']>;
  /**
   * Fields required to update the product private metadata. Requires permissions to modify and to read the metadata of the object it's attached to.
   *
   * Warning: never store sensitive information, including financial data such as credit card details.
   */
  readonly privateMetadata?: InputMaybe<ReadonlyArray<MetadataInput>>;
  /** ID of the type that product belongs to. */
  readonly productType: Scalars['ID']['input'];
  /**
   * Defines the product rating value.
   * @deprecated Product rating is deprecated and will be removed. Use a numeric attribute instead.
   */
  readonly rating?: InputMaybe<Scalars['Float']['input']>;
  /** Search engine optimization fields. */
  readonly seo?: InputMaybe<SeoInput>;
  /** Product slug. */
  readonly slug?: InputMaybe<Scalars['String']['input']>;
  /** ID of a tax class to assign to this product. If not provided, product will use the tax class which is assigned to the product type. */
  readonly taxClass?: InputMaybe<Scalars['ID']['input']>;
  /**
   * Tax rate for enabled tax gateway.
   * @deprecated Use tax classes to control the tax calculation for a product. If taxCode is provided, Saleor will try to find a tax class with given code (codes are stored in metadata) and assign it. If no tax class is found, it would be created and assigned.
   */
  readonly taxCode?: InputMaybe<Scalars['String']['input']>;
  /** Input list of product variants to create. */
  readonly variants?: InputMaybe<ReadonlyArray<ProductVariantBulkCreateInput>>;
  /** Weight of the Product. */
  readonly weight?: InputMaybe<Scalars['WeightScalar']['input']>;
};

export type ProductChannelListingCreateInput = {
  /** A start date time from which a product will be available for purchase. When not set and `isAvailable` is set to True, the current day is assumed. */
  readonly availableForPurchaseAt?: InputMaybe<Scalars['DateTime']['input']>;
  /** ID of a channel. */
  readonly channelId: Scalars['ID']['input'];
  /** Determines if product should be available for purchase in this channel. This does not guarantee the availability of stock. When set to `False`, this product is still visible to customers, but it cannot be purchased. */
  readonly isAvailableForPurchase?: InputMaybe<Scalars['Boolean']['input']>;
  /** Determines if object is visible to customers. */
  readonly isPublished?: InputMaybe<Scalars['Boolean']['input']>;
  /** Publication date time. ISO 8601 standard. */
  readonly publishedAt?: InputMaybe<Scalars['DateTime']['input']>;
  /** Determines if product is visible in product listings (doesn't apply to product collections). */
  readonly visibleInListings?: InputMaybe<Scalars['Boolean']['input']>;
};

export type ProductErrorCode =
  | 'ALREADY_EXISTS'
  | 'ATTRIBUTE_ALREADY_ASSIGNED'
  | 'ATTRIBUTE_CANNOT_BE_ASSIGNED'
  | 'ATTRIBUTE_VARIANTS_DISABLED'
  | 'CANNOT_MANAGE_PRODUCT_WITHOUT_VARIANT'
  | 'DUPLICATED_INPUT_ITEM'
  | 'FILE_SIZE_LIMIT_EXCEEDED'
  | 'GRAPHQL_ERROR'
  | 'INVALID'
  | 'INVALID_FILE_TYPE'
  | 'INVALID_PRICE'
  | 'MEDIA_ALREADY_ASSIGNED'
  | 'NOT_FOUND'
  | 'NOT_PRODUCTS_IMAGE'
  | 'NOT_PRODUCTS_VARIANT'
  | 'PREORDER_VARIANT_CANNOT_BE_DEACTIVATED'
  | 'PRODUCT_NOT_ASSIGNED_TO_CHANNEL'
  | 'PRODUCT_WITHOUT_CATEGORY'
  | 'REQUIRED'
  | 'UNIQUE'
  | 'UNSUPPORTED_MEDIA_PROVIDER'
  | 'UNSUPPORTED_MIME_TYPE';

export type ProductTypeInput = {
  /**
   * Determines if product of this type has multiple variants. This option mainly simplifies product management in the dashboard. There is always at least one variant created under the hood.
   * @deprecated The field has no effect on the API behavior. This is a leftover from the past Simple/Configurable product distinction. Products can have multiple variants regardless of this setting.
   */
  readonly hasVariants?: InputMaybe<Scalars['Boolean']['input']>;
  /** Determines if products are digital - doesn't have any effect, it's present for backward-compatibility. */
  readonly isDigital?: InputMaybe<Scalars['Boolean']['input']>;
  /** Determines if shipping is required for products of this variant. */
  readonly isShippingRequired?: InputMaybe<Scalars['Boolean']['input']>;
  /** The product type kind. */
  readonly kind?: InputMaybe<ProductTypeKindEnum>;
  /** Name of the product type. */
  readonly name?: InputMaybe<Scalars['String']['input']>;
  /** List of attributes shared among all product variants. */
  readonly productAttributes?: InputMaybe<ReadonlyArray<Scalars['ID']['input']>>;
  /** Product type slug. */
  readonly slug?: InputMaybe<Scalars['String']['input']>;
  /** ID of a tax class to assign to this product type. All products of this product type would use this tax class, unless it's overridden in the `Product` type. */
  readonly taxClass?: InputMaybe<Scalars['ID']['input']>;
  /**
   * Tax rate for enabled tax gateway.
   * @deprecated Use tax classes to control the tax calculation for a product type. If taxCode is provided, Saleor will try to find a tax class with given code (codes are stored in metadata) and assign it. If no tax class is found, it would be created and assigned.
   */
  readonly taxCode?: InputMaybe<Scalars['String']['input']>;
  /** List of attributes used to distinguish between different variants of a product. */
  readonly variantAttributes?: InputMaybe<ReadonlyArray<Scalars['ID']['input']>>;
  /** Weight of the ProductType items. */
  readonly weight?: InputMaybe<Scalars['WeightScalar']['input']>;
};

export type ProductTypeKindEnum =
  | 'GIFT_CARD'
  | 'NORMAL';

export type ProductVariantBulkCreateInput = {
  /** List of attributes specific to this variant. */
  readonly attributes: ReadonlyArray<BulkAttributeValueInput>;
  /** List of prices assigned to channels. */
  readonly channelListings?: InputMaybe<ReadonlyArray<ProductVariantChannelListingAddInput>>;
  /** External ID of this product variant. */
  readonly externalReference?: InputMaybe<Scalars['String']['input']>;
  /**
   * Fields required to update the product variant metadata. Can be read by any API client authorized to read the object it's attached to.
   *
   * Warning: never store sensitive information, including financial data such as credit card details.
   */
  readonly metadata?: InputMaybe<ReadonlyArray<MetadataInput>>;
  /** Variant name. */
  readonly name?: InputMaybe<Scalars['String']['input']>;
  /**
   * Determines if variant is in preorder.
   * @deprecated Preorder is deprecated and will be removed. Model pre-sales with regular stock instead: create the planned quantity in a warehouse, or set `trackInventory` to false to sell without a stock limit.
   */
  readonly preorder?: InputMaybe<PreorderSettingsInput>;
  /**
   * Fields required to update the product variant private metadata. Requires permissions to modify and to read the metadata of the object it's attached to.
   *
   * Warning: never store sensitive information, including financial data such as credit card details.
   */
  readonly privateMetadata?: InputMaybe<ReadonlyArray<MetadataInput>>;
  /** Determines maximum quantity of `ProductVariant`,that can be bought in a single checkout. */
  readonly quantityLimitPerCustomer?: InputMaybe<Scalars['Int']['input']>;
  /** Stock keeping unit. */
  readonly sku?: InputMaybe<Scalars['String']['input']>;
  /** Stocks of a product available for sale. */
  readonly stocks?: InputMaybe<ReadonlyArray<StockInput>>;
  /** Determines if the inventory of this variant should be tracked. If false, the quantity won't change when customers buy this item. If the field is not provided, `Shop.trackInventoryByDefault` will be used. */
  readonly trackInventory?: InputMaybe<Scalars['Boolean']['input']>;
  /** Weight of the Product Variant. */
  readonly weight?: InputMaybe<Scalars['WeightScalar']['input']>;
};

export type ProductVariantChannelListingAddInput = {
  /** ID of a channel. */
  readonly channelId: Scalars['ID']['input'];
  /** Cost price of the variant in channel. */
  readonly costPrice?: InputMaybe<Scalars['PositiveDecimal']['input']>;
  /**
   * Determines whether the variant can be bought in this channel. When omitted on an existing listing, the current value is kept.
   *
   * Added in Saleor 3.23.
   */
  readonly isAvailableForPurchase?: InputMaybe<Scalars['Boolean']['input']>;
  /**
   * The threshold for preorder variant in channel.
   * @deprecated Preorder is deprecated and will be removed. Model pre-sales with regular stock instead: create the planned quantity in a warehouse, or set `trackInventory` to false to sell without a stock limit.
   */
  readonly preorderThreshold?: InputMaybe<Scalars['Int']['input']>;
  /** Price of the particular variant in channel. */
  readonly price: Scalars['PositiveDecimal']['input'];
  /** Previous price of the variant in channel. Useful for providing promotion information required by customer protection laws such as EU Omnibus directive. */
  readonly priorPrice?: InputMaybe<Scalars['PositiveDecimal']['input']>;
};

export type SeoInput = {
  /** SEO description. */
  readonly description?: InputMaybe<Scalars['String']['input']>;
  /** SEO title. */
  readonly title?: InputMaybe<Scalars['String']['input']>;
};

export type StockInput = {
  /** Quantity of items available for sell. */
  readonly quantity: Scalars['Int']['input'];
  /** Warehouse in which stock is located. */
  readonly warehouse: Scalars['ID']['input'];
};

export type StockSettingsInput = {
  /** Allocation strategy options. Strategy defines the preference of warehouses for allocations and reservations. */
  readonly allocationStrategy: AllocationStrategyEnum;
};

/**
 * Determine the transaction flow strategy.
 *
 *     AUTHORIZATION - the processed transaction should be only authorized
 *     CHARGE - the processed transaction should be charged.
 */
export type TransactionFlowStrategyEnum =
  | 'AUTHORIZATION'
  | 'CHARGE';

export type BulkCreateImportedProductsMutationVariables = Exact<{
  products: ReadonlyArray<ProductBulkCreateInput> | ProductBulkCreateInput;
}>;


export type BulkCreateImportedProductsMutation = { readonly productBulkCreate?: { readonly count: number, readonly errors: ReadonlyArray<{ readonly path?: string | null, readonly message?: string | null, readonly code: ProductBulkCreateErrorCode }>, readonly results: ReadonlyArray<{ readonly product?: { readonly id: string, readonly productVariants?: { readonly totalCount?: number | null } | null } | null, readonly errors?: ReadonlyArray<{ readonly path?: string | null, readonly message?: string | null, readonly code: ProductBulkCreateErrorCode }> | null }> } | null };

export type CreateImportAttributeMutationVariables = Exact<{
  input: AttributeCreateInput;
}>;


export type CreateImportAttributeMutation = { readonly attributeCreate?: { readonly attribute?: { readonly id: string } | null, readonly errors: ReadonlyArray<{ readonly field?: string | null, readonly message?: string | null, readonly code: AttributeErrorCode }> } | null };

export type CreateImportCategoryMutationVariables = Exact<{
  input: CategoryInput;
  parent?: InputMaybe<Scalars['ID']['input']>;
}>;


export type CreateImportCategoryMutation = { readonly categoryCreate?: { readonly category?: { readonly id: string } | null, readonly errors: ReadonlyArray<{ readonly field?: string | null, readonly message?: string | null, readonly code: ProductErrorCode }> } | null };

export type CreateImportChannelMutationVariables = Exact<{
  input: ChannelCreateInput;
}>;


export type CreateImportChannelMutation = { readonly channelCreate?: { readonly channel?: { readonly id: string } | null, readonly errors: ReadonlyArray<{ readonly field?: string | null, readonly message?: string | null, readonly code: ChannelErrorCode }> } | null };

export type CreateImportProductTypeMutationVariables = Exact<{
  input: ProductTypeInput;
}>;


export type CreateImportProductTypeMutation = { readonly productTypeCreate?: { readonly productType?: { readonly id: string } | null, readonly errors: ReadonlyArray<{ readonly field?: string | null, readonly message?: string | null, readonly code: ProductErrorCode }> } | null };

export type UpdateImportProductTypeMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  input: ProductTypeInput;
}>;


export type UpdateImportProductTypeMutation = { readonly productTypeUpdate?: { readonly productType?: { readonly id: string } | null, readonly errors: ReadonlyArray<{ readonly field?: string | null, readonly message?: string | null, readonly code: ProductErrorCode }> } | null };

export type AttributeByExternalReferenceQueryVariables = Exact<{
  externalReference: Scalars['String']['input'];
}>;


export type AttributeByExternalReferenceQuery = { readonly attribute?: { readonly id: string } | null };

export type AttributeBySlugQueryVariables = Exact<{
  slug: Scalars['String']['input'];
}>;


export type AttributeBySlugQuery = { readonly attribute?: { readonly id: string } | null };

export type CategoryBySlugQueryVariables = Exact<{
  slug: Scalars['String']['input'];
}>;


export type CategoryBySlugQuery = { readonly categories?: { readonly edges: ReadonlyArray<{ readonly node: { readonly id: string, readonly slug: string, readonly privateMetafield?: string | null, readonly parent?: { readonly id: string } | null } }> } | null };

export type ExistingImportChannelQueryVariables = Exact<{ [key: string]: never; }>;


export type ExistingImportChannelQuery = { readonly channels?: ReadonlyArray<{ readonly id: string, readonly slug: string, readonly currencyCode: string, readonly privateMetafield?: string | null }> | null };

export type ProductByExternalReferenceQueryVariables = Exact<{
  externalReference: Scalars['String']['input'];
}>;


export type ProductByExternalReferenceQuery = { readonly product?: { readonly id: string, readonly managed?: string | null, readonly connectorId?: string | null, readonly sourceInstanceId?: string | null } | null };

export type ProductTypeBySlugQueryVariables = Exact<{
  slug: Scalars['String']['input'];
}>;


export type ProductTypeBySlugQuery = { readonly productTypes?: { readonly edges: ReadonlyArray<{ readonly node: { readonly id: string, readonly productAttributes?: ReadonlyArray<{ readonly id: string }> | null, readonly assignedVariantAttributes?: ReadonlyArray<{ readonly attribute: { readonly id: string } }> | null } }> } | null };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: DocumentTypeDecoration<TResult, TVariables>['__apiType'];

  constructor(private value: string, public __meta__?: Record<string, any>) {
    super(value);
  }

  toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}

export const BulkCreateImportedProductsDocument = new TypedDocumentString(`
    mutation BulkCreateImportedProducts($products: [ProductBulkCreateInput!]!) {
  productBulkCreate(products: $products, errorPolicy: REJECT_FAILED_ROWS) {
    count
    errors {
      path
      message
      code
    }
    results {
      product {
        id
        productVariants(first: 1) {
          totalCount
        }
      }
      errors {
        path
        message
        code
      }
    }
  }
}
    `) as unknown as TypedDocumentString<BulkCreateImportedProductsMutation, BulkCreateImportedProductsMutationVariables>;
export const CreateImportAttributeDocument = new TypedDocumentString(`
    mutation CreateImportAttribute($input: AttributeCreateInput!) {
  attributeCreate(input: $input) {
    attribute {
      id
    }
    errors {
      field
      message
      code
    }
  }
}
    `) as unknown as TypedDocumentString<CreateImportAttributeMutation, CreateImportAttributeMutationVariables>;
export const CreateImportCategoryDocument = new TypedDocumentString(`
    mutation CreateImportCategory($input: CategoryInput!, $parent: ID) {
  categoryCreate(input: $input, parent: $parent) {
    category {
      id
    }
    errors {
      field
      message
      code
    }
  }
}
    `) as unknown as TypedDocumentString<CreateImportCategoryMutation, CreateImportCategoryMutationVariables>;
export const CreateImportChannelDocument = new TypedDocumentString(`
    mutation CreateImportChannel($input: ChannelCreateInput!) {
  channelCreate(input: $input) {
    channel {
      id
    }
    errors {
      field
      message
      code
    }
  }
}
    `) as unknown as TypedDocumentString<CreateImportChannelMutation, CreateImportChannelMutationVariables>;
export const CreateImportProductTypeDocument = new TypedDocumentString(`
    mutation CreateImportProductType($input: ProductTypeInput!) {
  productTypeCreate(input: $input) {
    productType {
      id
    }
    errors {
      field
      message
      code
    }
  }
}
    `) as unknown as TypedDocumentString<CreateImportProductTypeMutation, CreateImportProductTypeMutationVariables>;
export const UpdateImportProductTypeDocument = new TypedDocumentString(`
    mutation UpdateImportProductType($id: ID!, $input: ProductTypeInput!) {
  productTypeUpdate(id: $id, input: $input) {
    productType {
      id
    }
    errors {
      field
      message
      code
    }
  }
}
    `) as unknown as TypedDocumentString<UpdateImportProductTypeMutation, UpdateImportProductTypeMutationVariables>;
export const AttributeByExternalReferenceDocument = new TypedDocumentString(`
    query AttributeByExternalReference($externalReference: String!) {
  attribute(externalReference: $externalReference) {
    id
  }
}
    `) as unknown as TypedDocumentString<AttributeByExternalReferenceQuery, AttributeByExternalReferenceQueryVariables>;
export const AttributeBySlugDocument = new TypedDocumentString(`
    query AttributeBySlug($slug: String!) {
  attribute(slug: $slug) {
    id
  }
}
    `) as unknown as TypedDocumentString<AttributeBySlugQuery, AttributeBySlugQueryVariables>;
export const CategoryBySlugDocument = new TypedDocumentString(`
    query CategoryBySlug($slug: String!) {
  categories(first: 100, filter: {slugs: [$slug]}) {
    edges {
      node {
        id
        slug
        privateMetafield(key: "aboard.category")
        parent {
          id
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<CategoryBySlugQuery, CategoryBySlugQueryVariables>;
export const ExistingImportChannelDocument = new TypedDocumentString(`
    query ExistingImportChannel {
  channels {
    id
    slug
    currencyCode
    privateMetafield(key: "aboard.channel")
  }
}
    `) as unknown as TypedDocumentString<ExistingImportChannelQuery, ExistingImportChannelQueryVariables>;
export const ProductByExternalReferenceDocument = new TypedDocumentString(`
    query ProductByExternalReference($externalReference: String!) {
  product(externalReference: $externalReference) {
    id
    managed: privateMetafield(key: "aboard.managed")
    connectorId: privateMetafield(key: "aboard.connectorId")
    sourceInstanceId: privateMetafield(key: "aboard.sourceInstanceId")
  }
}
    `) as unknown as TypedDocumentString<ProductByExternalReferenceQuery, ProductByExternalReferenceQueryVariables>;
export const ProductTypeBySlugDocument = new TypedDocumentString(`
    query ProductTypeBySlug($slug: String!) {
  productTypes(first: 1, filter: {slugs: [$slug]}) {
    edges {
      node {
        id
        productAttributes {
          id
        }
        assignedVariantAttributes {
          attribute {
            id
          }
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<ProductTypeBySlugQuery, ProductTypeBySlugQueryVariables>;