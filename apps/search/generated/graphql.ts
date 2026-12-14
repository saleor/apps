import gql from 'graphql-tag';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
type JSONValue = string | number | boolean | null | { [key: string]: JSONValue } | JSONValue[];
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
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

export type AssignedAttributeReferenceInput = {
  /** Returns objects with a reference pointing to a category identified by the given slug. */
  categorySlugs?: InputMaybe<ContainsFilterInput>;
  /** Returns objects with a reference pointing to a collection identified by the given slug. */
  collectionSlugs?: InputMaybe<ContainsFilterInput>;
  /** Returns objects with a reference pointing to a page identified by the given slug. */
  pageSlugs?: InputMaybe<ContainsFilterInput>;
  /** Returns objects with a reference pointing to a product identified by the given slug. */
  productSlugs?: InputMaybe<ContainsFilterInput>;
  /** Returns objects with a reference pointing to a product variant identified by the given sku. */
  productVariantSkus?: InputMaybe<ContainsFilterInput>;
  /** Returns objects with a reference pointing to an object identified by the given ID. */
  referencedIds?: InputMaybe<ContainsFilterInput>;
};

export type AssignedAttributeValueInput = {
  /** Filter by boolean value for attributes of boolean type. */
  boolean?: InputMaybe<Scalars['Boolean']['input']>;
  /** Filter by date value for attributes of date type. */
  date?: InputMaybe<DateRangeInput>;
  /** Filter by date time value for attributes of date time type. */
  dateTime?: InputMaybe<DateTimeRangeInput>;
  /** Filter by name assigned to AttributeValue. */
  name?: InputMaybe<StringFilterInput>;
  /** Filter by numeric value for attributes of numeric type. */
  numeric?: InputMaybe<DecimalFilterInput>;
  /** Filter by reference attribute value. */
  reference?: InputMaybe<AssignedAttributeReferenceInput>;
  /** Filter by slug assigned to AttributeValue. */
  slug?: InputMaybe<StringFilterInput>;
};

export type AssignedAttributeWhereInput = {
  /** Filter by attribute slug. */
  slug?: InputMaybe<Scalars['String']['input']>;
  /** Filter by value of the attribute. Only one value input field is allowed. If provided more than one, the error will be raised. */
  value?: InputMaybe<AssignedAttributeValueInput>;
};

export type AttributeInput = {
  /**
   * The boolean value of the attribute. Requires `slug` to be provided.
   * @deprecated Use `value` instead.
   */
  boolean?: InputMaybe<Scalars['Boolean']['input']>;
  /**
   * The date range that the returned values should be in. In case of date/time attributes, the UTC midnight of the given date is used. Requires `slug` to be provided.
   * @deprecated Use `value` instead.
   */
  date?: InputMaybe<DateRangeInput>;
  /**
   * The date/time range that the returned values should be in. Requires `slug` to be provided.
   * @deprecated Use `value` instead.
   */
  dateTime?: InputMaybe<DateTimeRangeInput>;
  /** Internal representation of an attribute name. */
  slug?: InputMaybe<Scalars['String']['input']>;
  /** Filter by value of the attribute. Only one value input field is allowed. If provided more than one, the error will be raised. Cannot be combined with deprecated fields of `AttributeInput`. */
  value?: InputMaybe<AssignedAttributeValueInput>;
  /**
   * Slugs identifying the attributeValues associated with the Attribute. When specified, it filters the results to include only records with one of the matching values. Requires `slug` to be provided.
   * @deprecated Use `value` instead.
   */
  values?: InputMaybe<Array<Scalars['String']['input']>>;
  /**
   * The range that the returned values should be in. Requires `slug` to be provided.
   * @deprecated Use `value` instead.
   */
  valuesRange?: InputMaybe<IntRangeInput>;
};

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

/** Define the filtering options for fields that can contain multiple values. */
export type ContainsFilterInput = {
  /** The field contains all of the specified values. */
  containsAll?: InputMaybe<Array<Scalars['String']['input']>>;
  /** The field contains at least one of the specified values. */
  containsAny?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type DateRangeInput = {
  /** Start date. */
  gte?: InputMaybe<Scalars['Date']['input']>;
  /** End date. */
  lte?: InputMaybe<Scalars['Date']['input']>;
};

/** Define the filtering options for date time fields. */
export type DateTimeFilterInput = {
  /** The value equal to. */
  eq?: InputMaybe<Scalars['DateTime']['input']>;
  /** The value included in. */
  oneOf?: InputMaybe<Array<Scalars['DateTime']['input']>>;
  /** The value in range. */
  range?: InputMaybe<DateTimeRangeInput>;
};

export type DateTimeRangeInput = {
  /** Start date. */
  gte?: InputMaybe<Scalars['DateTime']['input']>;
  /** End date. */
  lte?: InputMaybe<Scalars['DateTime']['input']>;
};

/** Define the filtering options for decimal fields. */
export type DecimalFilterInput = {
  /** The value equal to. */
  eq?: InputMaybe<Scalars['Decimal']['input']>;
  /** The value included in. */
  oneOf?: InputMaybe<Array<Scalars['Decimal']['input']>>;
  /** The value in range. */
  range?: InputMaybe<DecimalRangeInput>;
};

export type DecimalRangeInput = {
  /** Decimal value greater than or equal to. */
  gte?: InputMaybe<Scalars['Decimal']['input']>;
  /** Decimal value less than or equal to. */
  lte?: InputMaybe<Scalars['Decimal']['input']>;
};

/** Define the filtering options for foreign key fields. */
export type GlobalIdFilterInput = {
  /** The value equal to. */
  eq?: InputMaybe<Scalars['ID']['input']>;
  /** The value included in. */
  oneOf?: InputMaybe<Array<Scalars['ID']['input']>>;
};

export type IntRangeInput = {
  /** Value greater than or equal to. */
  gte?: InputMaybe<Scalars['Int']['input']>;
  /** Value less than or equal to. */
  lte?: InputMaybe<Scalars['Int']['input']>;
};

/** Language code enum. It contains all the languages supported by Saleor. */
export type LanguageCodeEnum =
  /** Afrikaans */
  | 'AF'
  /** Afrikaans (Namibia) */
  | 'AF_NA'
  /** Afrikaans (South Africa) */
  | 'AF_ZA'
  /** Aghem */
  | 'AGQ'
  /** Aghem (Cameroon) */
  | 'AGQ_CM'
  /** Akan */
  | 'AK'
  /** Akan (Ghana) */
  | 'AK_GH'
  /** Amharic */
  | 'AM'
  /** Amharic (Ethiopia) */
  | 'AM_ET'
  /** Arabic */
  | 'AR'
  /** Arabic (United Arab Emirates) */
  | 'AR_AE'
  /** Arabic (Bahrain) */
  | 'AR_BH'
  /** Arabic (Djibouti) */
  | 'AR_DJ'
  /** Arabic (Algeria) */
  | 'AR_DZ'
  /** Arabic (Egypt) */
  | 'AR_EG'
  /** Arabic (Western Sahara) */
  | 'AR_EH'
  /** Arabic (Eritrea) */
  | 'AR_ER'
  /** Arabic (Israel) */
  | 'AR_IL'
  /** Arabic (Iraq) */
  | 'AR_IQ'
  /** Arabic (Jordan) */
  | 'AR_JO'
  /** Arabic (Comoros) */
  | 'AR_KM'
  /** Arabic (Kuwait) */
  | 'AR_KW'
  /** Arabic (Lebanon) */
  | 'AR_LB'
  /** Arabic (Libya) */
  | 'AR_LY'
  /** Arabic (Morocco) */
  | 'AR_MA'
  /** Arabic (Mauritania) */
  | 'AR_MR'
  /** Arabic (Oman) */
  | 'AR_OM'
  /** Arabic (Palestinian Territories) */
  | 'AR_PS'
  /** Arabic (Qatar) */
  | 'AR_QA'
  /** Arabic (Saudi Arabia) */
  | 'AR_SA'
  /** Arabic (Sudan) */
  | 'AR_SD'
  /** Arabic (Somalia) */
  | 'AR_SO'
  /** Arabic (South Sudan) */
  | 'AR_SS'
  /** Arabic (Syria) */
  | 'AR_SY'
  /** Arabic (Chad) */
  | 'AR_TD'
  /** Arabic (Tunisia) */
  | 'AR_TN'
  /** Arabic (Yemen) */
  | 'AR_YE'
  /** Assamese */
  | 'AS'
  /** Asu */
  | 'ASA'
  /** Asu (Tanzania) */
  | 'ASA_TZ'
  /** Asturian */
  | 'AST'
  /** Asturian (Spain) */
  | 'AST_ES'
  /** Assamese (India) */
  | 'AS_IN'
  /** Azerbaijani */
  | 'AZ'
  /** Azerbaijani (Cyrillic) */
  | 'AZ_CYRL'
  /** Azerbaijani (Cyrillic, Azerbaijan) */
  | 'AZ_CYRL_AZ'
  /** Azerbaijani (Latin) */
  | 'AZ_LATN'
  /** Azerbaijani (Latin, Azerbaijan) */
  | 'AZ_LATN_AZ'
  /** Basaa */
  | 'BAS'
  /** Basaa (Cameroon) */
  | 'BAS_CM'
  /** Belarusian */
  | 'BE'
  /** Bemba */
  | 'BEM'
  /** Bemba (Zambia) */
  | 'BEM_ZM'
  /** Bena */
  | 'BEZ'
  /** Bena (Tanzania) */
  | 'BEZ_TZ'
  /** Belarusian (Belarus) */
  | 'BE_BY'
  /** Bulgarian */
  | 'BG'
  /** Bulgarian (Bulgaria) */
  | 'BG_BG'
  /** Bambara */
  | 'BM'
  /** Bambara (Mali) */
  | 'BM_ML'
  /** Bangla */
  | 'BN'
  /** Bangla (Bangladesh) */
  | 'BN_BD'
  /** Bangla (India) */
  | 'BN_IN'
  /** Tibetan */
  | 'BO'
  /** Tibetan (China) */
  | 'BO_CN'
  /** Tibetan (India) */
  | 'BO_IN'
  /** Breton */
  | 'BR'
  /** Bodo */
  | 'BRX'
  /** Bodo (India) */
  | 'BRX_IN'
  /** Breton (France) */
  | 'BR_FR'
  /** Bosnian */
  | 'BS'
  /** Bosnian (Cyrillic) */
  | 'BS_CYRL'
  /** Bosnian (Cyrillic, Bosnia & Herzegovina) */
  | 'BS_CYRL_BA'
  /** Bosnian (Latin) */
  | 'BS_LATN'
  /** Bosnian (Latin, Bosnia & Herzegovina) */
  | 'BS_LATN_BA'
  /** Catalan */
  | 'CA'
  /** Catalan (Andorra) */
  | 'CA_AD'
  /** Catalan (Spain) */
  | 'CA_ES'
  /** Catalan (Spain, Valencian) */
  | 'CA_ES_VALENCIA'
  /** Catalan (France) */
  | 'CA_FR'
  /** Catalan (Italy) */
  | 'CA_IT'
  /** Chakma */
  | 'CCP'
  /** Chakma (Bangladesh) */
  | 'CCP_BD'
  /** Chakma (India) */
  | 'CCP_IN'
  /** Chechen */
  | 'CE'
  /** Cebuano */
  | 'CEB'
  /** Cebuano (Philippines) */
  | 'CEB_PH'
  /** Chechen (Russia) */
  | 'CE_RU'
  /** Chiga */
  | 'CGG'
  /** Chiga (Uganda) */
  | 'CGG_UG'
  /** Cherokee */
  | 'CHR'
  /** Cherokee (United States) */
  | 'CHR_US'
  /** Central Kurdish */
  | 'CKB'
  /** Central Kurdish (Iraq) */
  | 'CKB_IQ'
  /** Central Kurdish (Iran) */
  | 'CKB_IR'
  /** Czech */
  | 'CS'
  /** Czech (Czechia) */
  | 'CS_CZ'
  /** Church Slavic */
  | 'CU'
  /** Church Slavic (Russia) */
  | 'CU_RU'
  /** Welsh */
  | 'CY'
  /** Welsh (United Kingdom) */
  | 'CY_GB'
  /** Danish */
  | 'DA'
  /** Taita */
  | 'DAV'
  /** Taita (Kenya) */
  | 'DAV_KE'
  /** Danish (Denmark) */
  | 'DA_DK'
  /** Danish (Greenland) */
  | 'DA_GL'
  /** German */
  | 'DE'
  /** German (Austria) */
  | 'DE_AT'
  /** German (Belgium) */
  | 'DE_BE'
  /** German (Switzerland) */
  | 'DE_CH'
  /** German (Germany) */
  | 'DE_DE'
  /** German (Italy) */
  | 'DE_IT'
  /** German (Liechtenstein) */
  | 'DE_LI'
  /** German (Luxembourg) */
  | 'DE_LU'
  /** Zarma */
  | 'DJE'
  /** Zarma (Niger) */
  | 'DJE_NE'
  /** Lower Sorbian */
  | 'DSB'
  /** Lower Sorbian (Germany) */
  | 'DSB_DE'
  /** Duala */
  | 'DUA'
  /** Duala (Cameroon) */
  | 'DUA_CM'
  /** Jola-Fonyi */
  | 'DYO'
  /** Jola-Fonyi (Senegal) */
  | 'DYO_SN'
  /** Dzongkha */
  | 'DZ'
  /** Dzongkha (Bhutan) */
  | 'DZ_BT'
  /** Embu */
  | 'EBU'
  /** Embu (Kenya) */
  | 'EBU_KE'
  /** Ewe */
  | 'EE'
  /** Ewe (Ghana) */
  | 'EE_GH'
  /** Ewe (Togo) */
  | 'EE_TG'
  /** Greek */
  | 'EL'
  /** Greek (Cyprus) */
  | 'EL_CY'
  /** Greek (Greece) */
  | 'EL_GR'
  /** English */
  | 'EN'
  /** English (United Arab Emirates) */
  | 'EN_AE'
  /** English (Antigua & Barbuda) */
  | 'EN_AG'
  /** English (Anguilla) */
  | 'EN_AI'
  /** English (American Samoa) */
  | 'EN_AS'
  /** English (Austria) */
  | 'EN_AT'
  /** English (Australia) */
  | 'EN_AU'
  /** English (Barbados) */
  | 'EN_BB'
  /** English (Belgium) */
  | 'EN_BE'
  /** English (Burundi) */
  | 'EN_BI'
  /** English (Bermuda) */
  | 'EN_BM'
  /** English (Bahamas) */
  | 'EN_BS'
  /** English (Botswana) */
  | 'EN_BW'
  /** English (Belize) */
  | 'EN_BZ'
  /** English (Canada) */
  | 'EN_CA'
  /** English (Cocos (Keeling) Islands) */
  | 'EN_CC'
  /** English (Switzerland) */
  | 'EN_CH'
  /** English (Cook Islands) */
  | 'EN_CK'
  /** English (Cameroon) */
  | 'EN_CM'
  /** English (Christmas Island) */
  | 'EN_CX'
  /** English (Cyprus) */
  | 'EN_CY'
  /** English (Germany) */
  | 'EN_DE'
  /** English (Diego Garcia) */
  | 'EN_DG'
  /** English (Denmark) */
  | 'EN_DK'
  /** English (Dominica) */
  | 'EN_DM'
  /** English (Eritrea) */
  | 'EN_ER'
  /** English (Finland) */
  | 'EN_FI'
  /** English (Fiji) */
  | 'EN_FJ'
  /** English (Falkland Islands) */
  | 'EN_FK'
  /** English (Micronesia) */
  | 'EN_FM'
  /** English (United Kingdom) */
  | 'EN_GB'
  /** English (Grenada) */
  | 'EN_GD'
  /** English (Guernsey) */
  | 'EN_GG'
  /** English (Ghana) */
  | 'EN_GH'
  /** English (Gibraltar) */
  | 'EN_GI'
  /** English (Gambia) */
  | 'EN_GM'
  /** English (Guam) */
  | 'EN_GU'
  /** English (Guyana) */
  | 'EN_GY'
  /** English (Hong Kong SAR China) */
  | 'EN_HK'
  /** English (Ireland) */
  | 'EN_IE'
  /** English (Israel) */
  | 'EN_IL'
  /** English (Isle of Man) */
  | 'EN_IM'
  /** English (India) */
  | 'EN_IN'
  /** English (British Indian Ocean Territory) */
  | 'EN_IO'
  /** English (Jersey) */
  | 'EN_JE'
  /** English (Jamaica) */
  | 'EN_JM'
  /** English (Kenya) */
  | 'EN_KE'
  /** English (Kiribati) */
  | 'EN_KI'
  /** English (St. Kitts & Nevis) */
  | 'EN_KN'
  /** English (Cayman Islands) */
  | 'EN_KY'
  /** English (St. Lucia) */
  | 'EN_LC'
  /** English (Liberia) */
  | 'EN_LR'
  /** English (Lesotho) */
  | 'EN_LS'
  /** English (Madagascar) */
  | 'EN_MG'
  /** English (Marshall Islands) */
  | 'EN_MH'
  /** English (Macao SAR China) */
  | 'EN_MO'
  /** English (Northern Mariana Islands) */
  | 'EN_MP'
  /** English (Montserrat) */
  | 'EN_MS'
  /** English (Malta) */
  | 'EN_MT'
  /** English (Mauritius) */
  | 'EN_MU'
  /** English (Malawi) */
  | 'EN_MW'
  /** English (Malaysia) */
  | 'EN_MY'
  /** English (Namibia) */
  | 'EN_NA'
  /** English (Norfolk Island) */
  | 'EN_NF'
  /** English (Nigeria) */
  | 'EN_NG'
  /** English (Netherlands) */
  | 'EN_NL'
  /** English (Nauru) */
  | 'EN_NR'
  /** English (Niue) */
  | 'EN_NU'
  /** English (New Zealand) */
  | 'EN_NZ'
  /** English (Papua New Guinea) */
  | 'EN_PG'
  /** English (Philippines) */
  | 'EN_PH'
  /** English (Pakistan) */
  | 'EN_PK'
  /** English (Pitcairn Islands) */
  | 'EN_PN'
  /** English (Puerto Rico) */
  | 'EN_PR'
  /** English (Palau) */
  | 'EN_PW'
  /** English (Rwanda) */
  | 'EN_RW'
  /** English (Solomon Islands) */
  | 'EN_SB'
  /** English (Seychelles) */
  | 'EN_SC'
  /** English (Sudan) */
  | 'EN_SD'
  /** English (Sweden) */
  | 'EN_SE'
  /** English (Singapore) */
  | 'EN_SG'
  /** English (St. Helena) */
  | 'EN_SH'
  /** English (Slovenia) */
  | 'EN_SI'
  /** English (Sierra Leone) */
  | 'EN_SL'
  /** English (South Sudan) */
  | 'EN_SS'
  /** English (Sint Maarten) */
  | 'EN_SX'
  /** English (Eswatini) */
  | 'EN_SZ'
  /** English (Turks & Caicos Islands) */
  | 'EN_TC'
  /** English (Tokelau) */
  | 'EN_TK'
  /** English (Tonga) */
  | 'EN_TO'
  /** English (Trinidad & Tobago) */
  | 'EN_TT'
  /** English (Tuvalu) */
  | 'EN_TV'
  /** English (Tanzania) */
  | 'EN_TZ'
  /** English (Uganda) */
  | 'EN_UG'
  /** English (U.S. Outlying Islands) */
  | 'EN_UM'
  /** English (United States) */
  | 'EN_US'
  /** English (St. Vincent & Grenadines) */
  | 'EN_VC'
  /** English (British Virgin Islands) */
  | 'EN_VG'
  /** English (U.S. Virgin Islands) */
  | 'EN_VI'
  /** English (Vanuatu) */
  | 'EN_VU'
  /** English (Samoa) */
  | 'EN_WS'
  /** English (South Africa) */
  | 'EN_ZA'
  /** English (Zambia) */
  | 'EN_ZM'
  /** English (Zimbabwe) */
  | 'EN_ZW'
  /** Esperanto */
  | 'EO'
  /** Spanish */
  | 'ES'
  /** Spanish (Argentina) */
  | 'ES_AR'
  /** Spanish (Bolivia) */
  | 'ES_BO'
  /** Spanish (Brazil) */
  | 'ES_BR'
  /** Spanish (Belize) */
  | 'ES_BZ'
  /** Spanish (Chile) */
  | 'ES_CL'
  /** Spanish (Colombia) */
  | 'ES_CO'
  /** Spanish (Costa Rica) */
  | 'ES_CR'
  /** Spanish (Cuba) */
  | 'ES_CU'
  /** Spanish (Dominican Republic) */
  | 'ES_DO'
  /** Spanish (Ceuta & Melilla) */
  | 'ES_EA'
  /** Spanish (Ecuador) */
  | 'ES_EC'
  /** Spanish (Spain) */
  | 'ES_ES'
  /** Spanish (Equatorial Guinea) */
  | 'ES_GQ'
  /** Spanish (Guatemala) */
  | 'ES_GT'
  /** Spanish (Honduras) */
  | 'ES_HN'
  /** Spanish (Canary Islands) */
  | 'ES_IC'
  /** Spanish (Mexico) */
  | 'ES_MX'
  /** Spanish (Nicaragua) */
  | 'ES_NI'
  /** Spanish (Panama) */
  | 'ES_PA'
  /** Spanish (Peru) */
  | 'ES_PE'
  /** Spanish (Philippines) */
  | 'ES_PH'
  /** Spanish (Puerto Rico) */
  | 'ES_PR'
  /** Spanish (Paraguay) */
  | 'ES_PY'
  /** Spanish (El Salvador) */
  | 'ES_SV'
  /** Spanish (United States) */
  | 'ES_US'
  /** Spanish (Uruguay) */
  | 'ES_UY'
  /** Spanish (Venezuela) */
  | 'ES_VE'
  /** Estonian */
  | 'ET'
  /** Estonian (Estonia) */
  | 'ET_EE'
  /** Basque */
  | 'EU'
  /** Basque (Spain) */
  | 'EU_ES'
  /** Ewondo */
  | 'EWO'
  /** Ewondo (Cameroon) */
  | 'EWO_CM'
  /** Persian */
  | 'FA'
  /** Persian (Afghanistan) */
  | 'FA_AF'
  /** Persian (Iran) */
  | 'FA_IR'
  /** Fulah */
  | 'FF'
  /** Fulah (Adlam) */
  | 'FF_ADLM'
  /** Fulah (Adlam, Burkina Faso) */
  | 'FF_ADLM_BF'
  /** Fulah (Adlam, Cameroon) */
  | 'FF_ADLM_CM'
  /** Fulah (Adlam, Ghana) */
  | 'FF_ADLM_GH'
  /** Fulah (Adlam, Gambia) */
  | 'FF_ADLM_GM'
  /** Fulah (Adlam, Guinea) */
  | 'FF_ADLM_GN'
  /** Fulah (Adlam, Guinea-Bissau) */
  | 'FF_ADLM_GW'
  /** Fulah (Adlam, Liberia) */
  | 'FF_ADLM_LR'
  /** Fulah (Adlam, Mauritania) */
  | 'FF_ADLM_MR'
  /** Fulah (Adlam, Niger) */
  | 'FF_ADLM_NE'
  /** Fulah (Adlam, Nigeria) */
  | 'FF_ADLM_NG'
  /** Fulah (Adlam, Sierra Leone) */
  | 'FF_ADLM_SL'
  /** Fulah (Adlam, Senegal) */
  | 'FF_ADLM_SN'
  /** Fulah (Latin) */
  | 'FF_LATN'
  /** Fulah (Latin, Burkina Faso) */
  | 'FF_LATN_BF'
  /** Fulah (Latin, Cameroon) */
  | 'FF_LATN_CM'
  /** Fulah (Latin, Ghana) */
  | 'FF_LATN_GH'
  /** Fulah (Latin, Gambia) */
  | 'FF_LATN_GM'
  /** Fulah (Latin, Guinea) */
  | 'FF_LATN_GN'
  /** Fulah (Latin, Guinea-Bissau) */
  | 'FF_LATN_GW'
  /** Fulah (Latin, Liberia) */
  | 'FF_LATN_LR'
  /** Fulah (Latin, Mauritania) */
  | 'FF_LATN_MR'
  /** Fulah (Latin, Niger) */
  | 'FF_LATN_NE'
  /** Fulah (Latin, Nigeria) */
  | 'FF_LATN_NG'
  /** Fulah (Latin, Sierra Leone) */
  | 'FF_LATN_SL'
  /** Fulah (Latin, Senegal) */
  | 'FF_LATN_SN'
  /** Finnish */
  | 'FI'
  /** Filipino */
  | 'FIL'
  /** Filipino (Philippines) */
  | 'FIL_PH'
  /** Finnish (Finland) */
  | 'FI_FI'
  /** Faroese */
  | 'FO'
  /** Faroese (Denmark) */
  | 'FO_DK'
  /** Faroese (Faroe Islands) */
  | 'FO_FO'
  /** French */
  | 'FR'
  /** French (Belgium) */
  | 'FR_BE'
  /** French (Burkina Faso) */
  | 'FR_BF'
  /** French (Burundi) */
  | 'FR_BI'
  /** French (Benin) */
  | 'FR_BJ'
  /** French (St. Barthélemy) */
  | 'FR_BL'
  /** French (Canada) */
  | 'FR_CA'
  /** French (Congo - Kinshasa) */
  | 'FR_CD'
  /** French (Central African Republic) */
  | 'FR_CF'
  /** French (Congo - Brazzaville) */
  | 'FR_CG'
  /** French (Switzerland) */
  | 'FR_CH'
  /** French (Côte d’Ivoire) */
  | 'FR_CI'
  /** French (Cameroon) */
  | 'FR_CM'
  /** French (Djibouti) */
  | 'FR_DJ'
  /** French (Algeria) */
  | 'FR_DZ'
  /** French (France) */
  | 'FR_FR'
  /** French (Gabon) */
  | 'FR_GA'
  /** French (French Guiana) */
  | 'FR_GF'
  /** French (Guinea) */
  | 'FR_GN'
  /** French (Guadeloupe) */
  | 'FR_GP'
  /** French (Equatorial Guinea) */
  | 'FR_GQ'
  /** French (Haiti) */
  | 'FR_HT'
  /** French (Comoros) */
  | 'FR_KM'
  /** French (Luxembourg) */
  | 'FR_LU'
  /** French (Morocco) */
  | 'FR_MA'
  /** French (Monaco) */
  | 'FR_MC'
  /** French (St. Martin) */
  | 'FR_MF'
  /** French (Madagascar) */
  | 'FR_MG'
  /** French (Mali) */
  | 'FR_ML'
  /** French (Martinique) */
  | 'FR_MQ'
  /** French (Mauritania) */
  | 'FR_MR'
  /** French (Mauritius) */
  | 'FR_MU'
  /** French (New Caledonia) */
  | 'FR_NC'
  /** French (Niger) */
  | 'FR_NE'
  /** French (French Polynesia) */
  | 'FR_PF'
  /** French (St. Pierre & Miquelon) */
  | 'FR_PM'
  /** French (Réunion) */
  | 'FR_RE'
  /** French (Rwanda) */
  | 'FR_RW'
  /** French (Seychelles) */
  | 'FR_SC'
  /** French (Senegal) */
  | 'FR_SN'
  /** French (Syria) */
  | 'FR_SY'
  /** French (Chad) */
  | 'FR_TD'
  /** French (Togo) */
  | 'FR_TG'
  /** French (Tunisia) */
  | 'FR_TN'
  /** French (Vanuatu) */
  | 'FR_VU'
  /** French (Wallis & Futuna) */
  | 'FR_WF'
  /** French (Mayotte) */
  | 'FR_YT'
  /** Friulian */
  | 'FUR'
  /** Friulian (Italy) */
  | 'FUR_IT'
  /** Western Frisian */
  | 'FY'
  /** Western Frisian (Netherlands) */
  | 'FY_NL'
  /** Irish */
  | 'GA'
  /** Irish (United Kingdom) */
  | 'GA_GB'
  /** Irish (Ireland) */
  | 'GA_IE'
  /** Scottish Gaelic */
  | 'GD'
  /** Scottish Gaelic (United Kingdom) */
  | 'GD_GB'
  /** Galician */
  | 'GL'
  /** Galician (Spain) */
  | 'GL_ES'
  /** Swiss German */
  | 'GSW'
  /** Swiss German (Switzerland) */
  | 'GSW_CH'
  /** Swiss German (France) */
  | 'GSW_FR'
  /** Swiss German (Liechtenstein) */
  | 'GSW_LI'
  /** Gujarati */
  | 'GU'
  /** Gusii */
  | 'GUZ'
  /** Gusii (Kenya) */
  | 'GUZ_KE'
  /** Gujarati (India) */
  | 'GU_IN'
  /** Manx */
  | 'GV'
  /** Manx (Isle of Man) */
  | 'GV_IM'
  /** Hausa */
  | 'HA'
  /** Hawaiian */
  | 'HAW'
  /** Hawaiian (United States) */
  | 'HAW_US'
  /** Hausa (Ghana) */
  | 'HA_GH'
  /** Hausa (Niger) */
  | 'HA_NE'
  /** Hausa (Nigeria) */
  | 'HA_NG'
  /** Hebrew */
  | 'HE'
  /** Hebrew (Israel) */
  | 'HE_IL'
  /** Hindi */
  | 'HI'
  /** Hindi (India) */
  | 'HI_IN'
  /** Croatian */
  | 'HR'
  /** Croatian (Bosnia & Herzegovina) */
  | 'HR_BA'
  /** Croatian (Croatia) */
  | 'HR_HR'
  /** Upper Sorbian */
  | 'HSB'
  /** Upper Sorbian (Germany) */
  | 'HSB_DE'
  /** Hungarian */
  | 'HU'
  /** Hungarian (Hungary) */
  | 'HU_HU'
  /** Armenian */
  | 'HY'
  /** Armenian (Armenia) */
  | 'HY_AM'
  /** Interlingua */
  | 'IA'
  /** Indonesian */
  | 'ID'
  /** Indonesian (Indonesia) */
  | 'ID_ID'
  /** Igbo */
  | 'IG'
  /** Igbo (Nigeria) */
  | 'IG_NG'
  /** Sichuan Yi */
  | 'II'
  /** Sichuan Yi (China) */
  | 'II_CN'
  /** Icelandic */
  | 'IS'
  /** Icelandic (Iceland) */
  | 'IS_IS'
  /** Italian */
  | 'IT'
  /** Italian (Switzerland) */
  | 'IT_CH'
  /** Italian (Italy) */
  | 'IT_IT'
  /** Italian (San Marino) */
  | 'IT_SM'
  /** Italian (Vatican City) */
  | 'IT_VA'
  /** Japanese */
  | 'JA'
  /** Japanese (Japan) */
  | 'JA_JP'
  /** Ngomba */
  | 'JGO'
  /** Ngomba (Cameroon) */
  | 'JGO_CM'
  /** Machame */
  | 'JMC'
  /** Machame (Tanzania) */
  | 'JMC_TZ'
  /** Javanese */
  | 'JV'
  /** Javanese (Indonesia) */
  | 'JV_ID'
  /** Georgian */
  | 'KA'
  /** Kabyle */
  | 'KAB'
  /** Kabyle (Algeria) */
  | 'KAB_DZ'
  /** Kamba */
  | 'KAM'
  /** Kamba (Kenya) */
  | 'KAM_KE'
  /** Georgian (Georgia) */
  | 'KA_GE'
  /** Makonde */
  | 'KDE'
  /** Makonde (Tanzania) */
  | 'KDE_TZ'
  /** Kabuverdianu */
  | 'KEA'
  /** Kabuverdianu (Cape Verde) */
  | 'KEA_CV'
  /** Koyra Chiini */
  | 'KHQ'
  /** Koyra Chiini (Mali) */
  | 'KHQ_ML'
  /** Kikuyu */
  | 'KI'
  /** Kikuyu (Kenya) */
  | 'KI_KE'
  /** Kazakh */
  | 'KK'
  /** Kako */
  | 'KKJ'
  /** Kako (Cameroon) */
  | 'KKJ_CM'
  /** Kazakh (Kazakhstan) */
  | 'KK_KZ'
  /** Kalaallisut */
  | 'KL'
  /** Kalenjin */
  | 'KLN'
  /** Kalenjin (Kenya) */
  | 'KLN_KE'
  /** Kalaallisut (Greenland) */
  | 'KL_GL'
  /** Khmer */
  | 'KM'
  /** Khmer (Cambodia) */
  | 'KM_KH'
  /** Kannada */
  | 'KN'
  /** Kannada (India) */
  | 'KN_IN'
  /** Korean */
  | 'KO'
  /** Konkani */
  | 'KOK'
  /** Konkani (India) */
  | 'KOK_IN'
  /** Korean (North Korea) */
  | 'KO_KP'
  /** Korean (South Korea) */
  | 'KO_KR'
  /** Kashmiri */
  | 'KS'
  /** Shambala */
  | 'KSB'
  /** Shambala (Tanzania) */
  | 'KSB_TZ'
  /** Bafia */
  | 'KSF'
  /** Bafia (Cameroon) */
  | 'KSF_CM'
  /** Colognian */
  | 'KSH'
  /** Colognian (Germany) */
  | 'KSH_DE'
  /** Kashmiri (Arabic) */
  | 'KS_ARAB'
  /** Kashmiri (Arabic, India) */
  | 'KS_ARAB_IN'
  /** Kurdish */
  | 'KU'
  /** Kurdish (Turkey) */
  | 'KU_TR'
  /** Cornish */
  | 'KW'
  /** Cornish (United Kingdom) */
  | 'KW_GB'
  /** Kyrgyz */
  | 'KY'
  /** Kyrgyz (Kyrgyzstan) */
  | 'KY_KG'
  /** Langi */
  | 'LAG'
  /** Langi (Tanzania) */
  | 'LAG_TZ'
  /** Luxembourgish */
  | 'LB'
  /** Luxembourgish (Luxembourg) */
  | 'LB_LU'
  /** Ganda */
  | 'LG'
  /** Ganda (Uganda) */
  | 'LG_UG'
  /** Lakota */
  | 'LKT'
  /** Lakota (United States) */
  | 'LKT_US'
  /** Lingala */
  | 'LN'
  /** Lingala (Angola) */
  | 'LN_AO'
  /** Lingala (Congo - Kinshasa) */
  | 'LN_CD'
  /** Lingala (Central African Republic) */
  | 'LN_CF'
  /** Lingala (Congo - Brazzaville) */
  | 'LN_CG'
  /** Lao */
  | 'LO'
  /** Lao (Laos) */
  | 'LO_LA'
  /** Northern Luri */
  | 'LRC'
  /** Northern Luri (Iraq) */
  | 'LRC_IQ'
  /** Northern Luri (Iran) */
  | 'LRC_IR'
  /** Lithuanian */
  | 'LT'
  /** Lithuanian (Lithuania) */
  | 'LT_LT'
  /** Luba-Katanga */
  | 'LU'
  /** Luo */
  | 'LUO'
  /** Luo (Kenya) */
  | 'LUO_KE'
  /** Luyia */
  | 'LUY'
  /** Luyia (Kenya) */
  | 'LUY_KE'
  /** Luba-Katanga (Congo - Kinshasa) */
  | 'LU_CD'
  /** Latvian */
  | 'LV'
  /** Latvian (Latvia) */
  | 'LV_LV'
  /** Maithili */
  | 'MAI'
  /** Maithili (India) */
  | 'MAI_IN'
  /** Masai */
  | 'MAS'
  /** Masai (Kenya) */
  | 'MAS_KE'
  /** Masai (Tanzania) */
  | 'MAS_TZ'
  /** Meru */
  | 'MER'
  /** Meru (Kenya) */
  | 'MER_KE'
  /** Morisyen */
  | 'MFE'
  /** Morisyen (Mauritius) */
  | 'MFE_MU'
  /** Malagasy */
  | 'MG'
  /** Makhuwa-Meetto */
  | 'MGH'
  /** Makhuwa-Meetto (Mozambique) */
  | 'MGH_MZ'
  /** Metaʼ */
  | 'MGO'
  /** Metaʼ (Cameroon) */
  | 'MGO_CM'
  /** Malagasy (Madagascar) */
  | 'MG_MG'
  /** Maori */
  | 'MI'
  /** Maori (New Zealand) */
  | 'MI_NZ'
  /** Macedonian */
  | 'MK'
  /** Macedonian (North Macedonia) */
  | 'MK_MK'
  /** Malayalam */
  | 'ML'
  /** Malayalam (India) */
  | 'ML_IN'
  /** Mongolian */
  | 'MN'
  /** Manipuri */
  | 'MNI'
  /** Manipuri (Bangla) */
  | 'MNI_BENG'
  /** Manipuri (Bangla, India) */
  | 'MNI_BENG_IN'
  /** Mongolian (Mongolia) */
  | 'MN_MN'
  /** Marathi */
  | 'MR'
  /** Marathi (India) */
  | 'MR_IN'
  /** Malay */
  | 'MS'
  /** Malay (Brunei) */
  | 'MS_BN'
  /** Malay (Indonesia) */
  | 'MS_ID'
  /** Malay (Malaysia) */
  | 'MS_MY'
  /** Malay (Singapore) */
  | 'MS_SG'
  /** Maltese */
  | 'MT'
  /** Maltese (Malta) */
  | 'MT_MT'
  /** Mundang */
  | 'MUA'
  /** Mundang (Cameroon) */
  | 'MUA_CM'
  /** Burmese */
  | 'MY'
  /** Burmese (Myanmar (Burma)) */
  | 'MY_MM'
  /** Mazanderani */
  | 'MZN'
  /** Mazanderani (Iran) */
  | 'MZN_IR'
  /** Nama */
  | 'NAQ'
  /** Nama (Namibia) */
  | 'NAQ_NA'
  /** Norwegian Bokmål */
  | 'NB'
  /** Norwegian Bokmål (Norway) */
  | 'NB_NO'
  /** Norwegian Bokmål (Svalbard & Jan Mayen) */
  | 'NB_SJ'
  /** North Ndebele */
  | 'ND'
  /** Low German */
  | 'NDS'
  /** Low German (Germany) */
  | 'NDS_DE'
  /** Low German (Netherlands) */
  | 'NDS_NL'
  /** North Ndebele (Zimbabwe) */
  | 'ND_ZW'
  /** Nepali */
  | 'NE'
  /** Nepali (India) */
  | 'NE_IN'
  /** Nepali (Nepal) */
  | 'NE_NP'
  /** Dutch */
  | 'NL'
  /** Dutch (Aruba) */
  | 'NL_AW'
  /** Dutch (Belgium) */
  | 'NL_BE'
  /** Dutch (Caribbean Netherlands) */
  | 'NL_BQ'
  /** Dutch (Curaçao) */
  | 'NL_CW'
  /** Dutch (Netherlands) */
  | 'NL_NL'
  /** Dutch (Suriname) */
  | 'NL_SR'
  /** Dutch (Sint Maarten) */
  | 'NL_SX'
  /** Kwasio */
  | 'NMG'
  /** Kwasio (Cameroon) */
  | 'NMG_CM'
  /** Norwegian Nynorsk */
  | 'NN'
  /** Ngiemboon */
  | 'NNH'
  /** Ngiemboon (Cameroon) */
  | 'NNH_CM'
  /** Norwegian Nynorsk (Norway) */
  | 'NN_NO'
  /** Nuer */
  | 'NUS'
  /** Nuer (South Sudan) */
  | 'NUS_SS'
  /** Nyankole */
  | 'NYN'
  /** Nyankole (Uganda) */
  | 'NYN_UG'
  /** Oromo */
  | 'OM'
  /** Oromo (Ethiopia) */
  | 'OM_ET'
  /** Oromo (Kenya) */
  | 'OM_KE'
  /** Odia */
  | 'OR'
  /** Odia (India) */
  | 'OR_IN'
  /** Ossetic */
  | 'OS'
  /** Ossetic (Georgia) */
  | 'OS_GE'
  /** Ossetic (Russia) */
  | 'OS_RU'
  /** Punjabi */
  | 'PA'
  /** Punjabi (Arabic) */
  | 'PA_ARAB'
  /** Punjabi (Arabic, Pakistan) */
  | 'PA_ARAB_PK'
  /** Punjabi (Gurmukhi) */
  | 'PA_GURU'
  /** Punjabi (Gurmukhi, India) */
  | 'PA_GURU_IN'
  /** Nigerian Pidgin */
  | 'PCM'
  /** Nigerian Pidgin (Nigeria) */
  | 'PCM_NG'
  /** Polish */
  | 'PL'
  /** Polish (Poland) */
  | 'PL_PL'
  /** Prussian */
  | 'PRG'
  /** Pashto */
  | 'PS'
  /** Pashto (Afghanistan) */
  | 'PS_AF'
  /** Pashto (Pakistan) */
  | 'PS_PK'
  /** Portuguese */
  | 'PT'
  /** Portuguese (Angola) */
  | 'PT_AO'
  /** Portuguese (Brazil) */
  | 'PT_BR'
  /** Portuguese (Switzerland) */
  | 'PT_CH'
  /** Portuguese (Cape Verde) */
  | 'PT_CV'
  /** Portuguese (Equatorial Guinea) */
  | 'PT_GQ'
  /** Portuguese (Guinea-Bissau) */
  | 'PT_GW'
  /** Portuguese (Luxembourg) */
  | 'PT_LU'
  /** Portuguese (Macao SAR China) */
  | 'PT_MO'
  /** Portuguese (Mozambique) */
  | 'PT_MZ'
  /** Portuguese (Portugal) */
  | 'PT_PT'
  /** Portuguese (São Tomé & Príncipe) */
  | 'PT_ST'
  /** Portuguese (Timor-Leste) */
  | 'PT_TL'
  /** Quechua */
  | 'QU'
  /** Quechua (Bolivia) */
  | 'QU_BO'
  /** Quechua (Ecuador) */
  | 'QU_EC'
  /** Quechua (Peru) */
  | 'QU_PE'
  /** Romansh */
  | 'RM'
  /** Romansh (Switzerland) */
  | 'RM_CH'
  /** Rundi */
  | 'RN'
  /** Rundi (Burundi) */
  | 'RN_BI'
  /** Romanian */
  | 'RO'
  /** Rombo */
  | 'ROF'
  /** Rombo (Tanzania) */
  | 'ROF_TZ'
  /** Romanian (Moldova) */
  | 'RO_MD'
  /** Romanian (Romania) */
  | 'RO_RO'
  /** Russian */
  | 'RU'
  /** Russian (Belarus) */
  | 'RU_BY'
  /** Russian (Kyrgyzstan) */
  | 'RU_KG'
  /** Russian (Kazakhstan) */
  | 'RU_KZ'
  /** Russian (Moldova) */
  | 'RU_MD'
  /** Russian (Russia) */
  | 'RU_RU'
  /** Russian (Ukraine) */
  | 'RU_UA'
  /** Kinyarwanda */
  | 'RW'
  /** Rwa */
  | 'RWK'
  /** Rwa (Tanzania) */
  | 'RWK_TZ'
  /** Kinyarwanda (Rwanda) */
  | 'RW_RW'
  /** Sakha */
  | 'SAH'
  /** Sakha (Russia) */
  | 'SAH_RU'
  /** Samburu */
  | 'SAQ'
  /** Samburu (Kenya) */
  | 'SAQ_KE'
  /** Santali */
  | 'SAT'
  /** Santali (Ol Chiki) */
  | 'SAT_OLCK'
  /** Santali (Ol Chiki, India) */
  | 'SAT_OLCK_IN'
  /** Sangu */
  | 'SBP'
  /** Sangu (Tanzania) */
  | 'SBP_TZ'
  /** Sindhi */
  | 'SD'
  /** Sindhi (Arabic) */
  | 'SD_ARAB'
  /** Sindhi (Arabic, Pakistan) */
  | 'SD_ARAB_PK'
  /** Sindhi (Devanagari) */
  | 'SD_DEVA'
  /** Sindhi (Devanagari, India) */
  | 'SD_DEVA_IN'
  /** Northern Sami */
  | 'SE'
  /** Sena */
  | 'SEH'
  /** Sena (Mozambique) */
  | 'SEH_MZ'
  /** Koyraboro Senni */
  | 'SES'
  /** Koyraboro Senni (Mali) */
  | 'SES_ML'
  /** Northern Sami (Finland) */
  | 'SE_FI'
  /** Northern Sami (Norway) */
  | 'SE_NO'
  /** Northern Sami (Sweden) */
  | 'SE_SE'
  /** Sango */
  | 'SG'
  /** Sango (Central African Republic) */
  | 'SG_CF'
  /** Tachelhit */
  | 'SHI'
  /** Tachelhit (Latin) */
  | 'SHI_LATN'
  /** Tachelhit (Latin, Morocco) */
  | 'SHI_LATN_MA'
  /** Tachelhit (Tifinagh) */
  | 'SHI_TFNG'
  /** Tachelhit (Tifinagh, Morocco) */
  | 'SHI_TFNG_MA'
  /** Sinhala */
  | 'SI'
  /** Sinhala (Sri Lanka) */
  | 'SI_LK'
  /** Slovak */
  | 'SK'
  /** Slovak (Slovakia) */
  | 'SK_SK'
  /** Slovenian */
  | 'SL'
  /** Slovenian (Slovenia) */
  | 'SL_SI'
  /** Inari Sami */
  | 'SMN'
  /** Inari Sami (Finland) */
  | 'SMN_FI'
  /** Shona */
  | 'SN'
  /** Shona (Zimbabwe) */
  | 'SN_ZW'
  /** Somali */
  | 'SO'
  /** Somali (Djibouti) */
  | 'SO_DJ'
  /** Somali (Ethiopia) */
  | 'SO_ET'
  /** Somali (Kenya) */
  | 'SO_KE'
  /** Somali (Somalia) */
  | 'SO_SO'
  /** Albanian */
  | 'SQ'
  /** Albanian (Albania) */
  | 'SQ_AL'
  /** Albanian (North Macedonia) */
  | 'SQ_MK'
  /** Albanian (Kosovo) */
  | 'SQ_XK'
  /** Serbian */
  | 'SR'
  /** Serbian (Cyrillic) */
  | 'SR_CYRL'
  /** Serbian (Cyrillic, Bosnia & Herzegovina) */
  | 'SR_CYRL_BA'
  /** Serbian (Cyrillic, Montenegro) */
  | 'SR_CYRL_ME'
  /** Serbian (Cyrillic, Serbia) */
  | 'SR_CYRL_RS'
  /** Serbian (Cyrillic, Kosovo) */
  | 'SR_CYRL_XK'
  /** Serbian (Latin) */
  | 'SR_LATN'
  /** Serbian (Latin, Bosnia & Herzegovina) */
  | 'SR_LATN_BA'
  /** Serbian (Latin, Montenegro) */
  | 'SR_LATN_ME'
  /** Serbian (Latin, Serbia) */
  | 'SR_LATN_RS'
  /** Serbian (Latin, Kosovo) */
  | 'SR_LATN_XK'
  /** Sundanese */
  | 'SU'
  /** Sundanese (Latin) */
  | 'SU_LATN'
  /** Sundanese (Latin, Indonesia) */
  | 'SU_LATN_ID'
  /** Swedish */
  | 'SV'
  /** Swedish (Åland Islands) */
  | 'SV_AX'
  /** Swedish (Finland) */
  | 'SV_FI'
  /** Swedish (Sweden) */
  | 'SV_SE'
  /** Swahili */
  | 'SW'
  /** Swahili (Congo - Kinshasa) */
  | 'SW_CD'
  /** Swahili (Kenya) */
  | 'SW_KE'
  /** Swahili (Tanzania) */
  | 'SW_TZ'
  /** Swahili (Uganda) */
  | 'SW_UG'
  /** Tamil */
  | 'TA'
  /** Tamil (India) */
  | 'TA_IN'
  /** Tamil (Sri Lanka) */
  | 'TA_LK'
  /** Tamil (Malaysia) */
  | 'TA_MY'
  /** Tamil (Singapore) */
  | 'TA_SG'
  /** Telugu */
  | 'TE'
  /** Teso */
  | 'TEO'
  /** Teso (Kenya) */
  | 'TEO_KE'
  /** Teso (Uganda) */
  | 'TEO_UG'
  /** Telugu (India) */
  | 'TE_IN'
  /** Tajik */
  | 'TG'
  /** Tajik (Tajikistan) */
  | 'TG_TJ'
  /** Thai */
  | 'TH'
  /** Thai (Thailand) */
  | 'TH_TH'
  /** Tigrinya */
  | 'TI'
  /** Tigrinya (Eritrea) */
  | 'TI_ER'
  /** Tigrinya (Ethiopia) */
  | 'TI_ET'
  /** Turkmen */
  | 'TK'
  /** Turkmen (Turkmenistan) */
  | 'TK_TM'
  /** Tongan */
  | 'TO'
  /** Tongan (Tonga) */
  | 'TO_TO'
  /** Turkish */
  | 'TR'
  /** Turkish (Cyprus) */
  | 'TR_CY'
  /** Turkish (Turkey) */
  | 'TR_TR'
  /** Tatar */
  | 'TT'
  /** Tatar (Russia) */
  | 'TT_RU'
  /** Tasawaq */
  | 'TWQ'
  /** Tasawaq (Niger) */
  | 'TWQ_NE'
  /** Central Atlas Tamazight */
  | 'TZM'
  /** Central Atlas Tamazight (Morocco) */
  | 'TZM_MA'
  /** Uyghur */
  | 'UG'
  /** Uyghur (China) */
  | 'UG_CN'
  /** Ukrainian */
  | 'UK'
  /** Ukrainian (Ukraine) */
  | 'UK_UA'
  /** Urdu */
  | 'UR'
  /** Urdu (India) */
  | 'UR_IN'
  /** Urdu (Pakistan) */
  | 'UR_PK'
  /** Uzbek */
  | 'UZ'
  /** Uzbek (Arabic) */
  | 'UZ_ARAB'
  /** Uzbek (Arabic, Afghanistan) */
  | 'UZ_ARAB_AF'
  /** Uzbek (Cyrillic) */
  | 'UZ_CYRL'
  /** Uzbek (Cyrillic, Uzbekistan) */
  | 'UZ_CYRL_UZ'
  /** Uzbek (Latin) */
  | 'UZ_LATN'
  /** Uzbek (Latin, Uzbekistan) */
  | 'UZ_LATN_UZ'
  /** Vai */
  | 'VAI'
  /** Vai (Latin) */
  | 'VAI_LATN'
  /** Vai (Latin, Liberia) */
  | 'VAI_LATN_LR'
  /** Vai (Vai) */
  | 'VAI_VAII'
  /** Vai (Vai, Liberia) */
  | 'VAI_VAII_LR'
  /** Vietnamese */
  | 'VI'
  /** Vietnamese (Vietnam) */
  | 'VI_VN'
  /** Volapük */
  | 'VO'
  /** Vunjo */
  | 'VUN'
  /** Vunjo (Tanzania) */
  | 'VUN_TZ'
  /** Walser */
  | 'WAE'
  /** Walser (Switzerland) */
  | 'WAE_CH'
  /** Wolof */
  | 'WO'
  /** Wolof (Senegal) */
  | 'WO_SN'
  /** Xhosa */
  | 'XH'
  /** Xhosa (South Africa) */
  | 'XH_ZA'
  /** Soga */
  | 'XOG'
  /** Soga (Uganda) */
  | 'XOG_UG'
  /** Yangben */
  | 'YAV'
  /** Yangben (Cameroon) */
  | 'YAV_CM'
  /** Yiddish */
  | 'YI'
  /** Yoruba */
  | 'YO'
  /** Yoruba (Benin) */
  | 'YO_BJ'
  /** Yoruba (Nigeria) */
  | 'YO_NG'
  /** Cantonese */
  | 'YUE'
  /** Cantonese (Simplified) */
  | 'YUE_HANS'
  /** Cantonese (Simplified, China) */
  | 'YUE_HANS_CN'
  /** Cantonese (Traditional) */
  | 'YUE_HANT'
  /** Cantonese (Traditional, Hong Kong SAR China) */
  | 'YUE_HANT_HK'
  /** Standard Moroccan Tamazight */
  | 'ZGH'
  /** Standard Moroccan Tamazight (Morocco) */
  | 'ZGH_MA'
  /** Chinese */
  | 'ZH'
  /** Chinese (Simplified) */
  | 'ZH_HANS'
  /** Chinese (Simplified, China) */
  | 'ZH_HANS_CN'
  /** Chinese (Simplified, Hong Kong SAR China) */
  | 'ZH_HANS_HK'
  /** Chinese (Simplified, Macao SAR China) */
  | 'ZH_HANS_MO'
  /** Chinese (Simplified, Singapore) */
  | 'ZH_HANS_SG'
  /** Chinese (Traditional) */
  | 'ZH_HANT'
  /** Chinese (Traditional, Hong Kong SAR China) */
  | 'ZH_HANT_HK'
  /** Chinese (Traditional, Macao SAR China) */
  | 'ZH_HANT_MO'
  /** Chinese (Traditional, Taiwan) */
  | 'ZH_HANT_TW'
  /** Zulu */
  | 'ZU'
  /** Zulu (South Africa) */
  | 'ZU_ZA';

export type MetadataFilter = {
  /** Key of a metadata item. */
  key: Scalars['String']['input'];
  /** Value of a metadata item. */
  value?: InputMaybe<Scalars['String']['input']>;
};

/**
 * Allows filtering based on metadata key/value pairs.
 *
 *         Examples:
 *         - `{key: "size"}`
 *           Matches objects where the metadata key "size" exists, regardless of its value.
 *         - `{key: "color", value: {oneOf: ["blue", "green"]}}`
 *           Matches objects where the metadata key "color" is set to either "blue" or "green".
 *         - `{key: "status", value: {eq: "active"}}`
 *           Matches objects where the metadata key "status" is set to "active".
 */
export type MetadataFilterInput = {
  /** Key to filter by. If not other fields provided - checking the existence of the key in metadata. */
  key: Scalars['String']['input'];
  /** Value to filter by. */
  value?: InputMaybe<MetadataValueFilterInput>;
};

/** Define the filtering options for metadata value fields. */
export type MetadataValueFilterInput = {
  /** The value equal to. */
  eq?: InputMaybe<Scalars['String']['input']>;
  /** The value included in. */
  oneOf?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type PageWhereInput = {
  /** List of conditions that must be met. */
  AND?: InputMaybe<Array<PageWhereInput>>;
  /** A list of conditions of which at least one must be met. */
  OR?: InputMaybe<Array<PageWhereInput>>;
  /** Filter by attributes associated with the page. */
  attributes?: InputMaybe<Array<AssignedAttributeWhereInput>>;
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
  /** Filter by metadata fields. */
  metadata?: InputMaybe<MetadataFilterInput>;
  /** Filter by page type. */
  pageType?: InputMaybe<GlobalIdFilterInput>;
  /** Filter by page slug. */
  slug?: InputMaybe<StringFilterInput>;
};

export type PermissionEnum =
  | 'HANDLE_CHECKOUTS'
  | 'HANDLE_PAYMENTS'
  | 'HANDLE_TAXES'
  | 'IMPERSONATE_USER'
  | 'MANAGE_APPS'
  | 'MANAGE_CHANNELS'
  | 'MANAGE_CHECKOUTS'
  | 'MANAGE_CUSTOMER_TYPES_AND_ATTRIBUTES'
  | 'MANAGE_DISCOUNTS'
  | 'MANAGE_GIFT_CARD'
  | 'MANAGE_MENUS'
  | 'MANAGE_OBSERVABILITY'
  | 'MANAGE_ORDERS'
  | 'MANAGE_ORDERS_IMPORT'
  | 'MANAGE_PAGES'
  | 'MANAGE_PAGE_TYPES_AND_ATTRIBUTES'
  | 'MANAGE_PLUGINS'
  | 'MANAGE_PRODUCTS'
  | 'MANAGE_PRODUCT_TYPES_AND_ATTRIBUTES'
  | 'MANAGE_SETTINGS'
  | 'MANAGE_SHIPPING'
  | 'MANAGE_STAFF'
  | 'MANAGE_TAXES'
  | 'MANAGE_TRANSLATIONS'
  | 'MANAGE_USERS';

export type ProductMediaType =
  | 'IMAGE'
  | 'VIDEO';

export type ProductStockFilterInput = {
  quantity?: InputMaybe<IntRangeInput>;
  warehouseIds?: InputMaybe<Array<Scalars['ID']['input']>>;
};

export type ProductWhereInput = {
  /** List of conditions that must be met. */
  AND?: InputMaybe<Array<ProductWhereInput>>;
  /** A list of conditions of which at least one must be met. */
  OR?: InputMaybe<Array<ProductWhereInput>>;
  /** Filter by attributes associated with the product. */
  attributes?: InputMaybe<Array<AttributeInput>>;
  /** Filter by the date of availability for purchase. */
  availableFrom?: InputMaybe<Scalars['DateTime']['input']>;
  /** Filter by product category. */
  category?: InputMaybe<GlobalIdFilterInput>;
  /** Filter by collection. */
  collection?: InputMaybe<GlobalIdFilterInput>;
  /**
   * Filter by external reference.
   *
   * Added in Saleor 3.23.
   */
  externalReference?: InputMaybe<StringFilterInput>;
  /** Filter on whether product is a gift card or not. */
  giftCard?: InputMaybe<Scalars['Boolean']['input']>;
  /** Filter by product with category assigned. */
  hasCategory?: InputMaybe<Scalars['Boolean']['input']>;
  /**
   * Filter by product with preordered variants.
   * @deprecated Preorder is deprecated and will be removed. Model pre-sales with regular stock instead: create the planned quantity in a warehouse, or set `trackInventory` to false to sell without a stock limit.
   */
  hasPreorderedVariants?: InputMaybe<Scalars['Boolean']['input']>;
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
  /** Filter by availability for purchase. */
  isAvailable?: InputMaybe<Scalars['Boolean']['input']>;
  /** Filter by public visibility. */
  isPublished?: InputMaybe<Scalars['Boolean']['input']>;
  /** Filter by visibility on the channel. */
  isVisibleInListing?: InputMaybe<Scalars['Boolean']['input']>;
  metadata?: InputMaybe<Array<MetadataFilter>>;
  /** Filter by the lowest variant price after discounts. */
  minimalPrice?: InputMaybe<DecimalFilterInput>;
  /** Filter by product name. */
  name?: InputMaybe<StringFilterInput>;
  /** Filter by product variant price. */
  price?: InputMaybe<DecimalFilterInput>;
  /** Filter by product type. */
  productType?: InputMaybe<GlobalIdFilterInput>;
  /** Filter by the publication date. */
  publishedFrom?: InputMaybe<Scalars['DateTime']['input']>;
  /** Filter by product slug. */
  slug?: InputMaybe<StringFilterInput>;
  /** Filter by variants having specific stock status. */
  stockAvailability?: InputMaybe<StockAvailability>;
  /** Filter by stock of the product variant. */
  stocks?: InputMaybe<ProductStockFilterInput>;
  /** Filter by when was the most recent update. */
  updatedAt?: InputMaybe<DateTimeFilterInput>;
};

export type StockAvailability =
  | 'IN_STOCK'
  | 'OUT_OF_STOCK';

/** Define the filtering options for string fields. */
export type StringFilterInput = {
  /** The value equal to. */
  eq?: InputMaybe<Scalars['String']['input']>;
  /** The value included in. */
  oneOf?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type CategoryDataFragment = { __typename?: 'Category', id: string, name: string, slug: string, level: number, translation?: { __typename?: 'CategoryTranslation', name?: string | null, slug?: string | null } | null, ancestors?: { __typename?: 'CategoryCountableConnection', edges: Array<{ __typename?: 'CategoryCountableEdge', node: { __typename?: 'Category', id: string, name: string, slug: string, translation?: { __typename?: 'CategoryTranslation', name?: string | null, slug?: string | null } | null } }> } | null, metadata: Array<{ __typename?: 'MetadataItem', key: string, value: string }> };

export type CategoryNameTranslatedFragment = { __typename?: 'Category', name: string, translation?: { __typename?: 'CategoryTranslation', name?: string | null } | null };

export type MetadataItemFragment = { __typename?: 'MetadataItem', key: string, value: string };

export type OwnWebhookFragment = { __typename?: 'Webhook', id: string, isActive: boolean };

export type PageDataFragment = { __typename?: 'Page', id: string, title: string, slug: string, content?: string | null, seoTitle?: string | null, seoDescription?: string | null, translation?: { __typename?: 'PageTranslation', title?: string | null, content?: string | null, slug?: string | null, seoTitle?: string | null, seoDescription?: string | null } | null, pageType: { __typename?: 'PageType', id: string }, metadata: Array<{ __typename?: 'MetadataItem', key: string, value: string }>, attributes: Array<{ __typename?: 'SelectedAttribute', attribute: { __typename?: 'Attribute', name: string, inputType?: AttributeInputTypeEnum | null, translation?: { __typename?: 'AttributeTranslation', name: string } | null }, values: Array<{ __typename?: 'AttributeValue', name?: string | null, boolean?: boolean | null, value?: string | null, inputType?: AttributeInputTypeEnum | null, reference?: string | null, translation?: { __typename?: 'AttributeValueTranslation', name: string } | null }> }> };

export type ProductAttributesDataFragment = { __typename?: 'SelectedAttribute', attribute: { __typename?: 'Attribute', name: string, inputType?: AttributeInputTypeEnum | null, translation?: { __typename?: 'AttributeTranslation', name: string } | null }, values: Array<{ __typename?: 'AttributeValue', name?: string | null, boolean?: boolean | null, value?: string | null, inputType?: AttributeInputTypeEnum | null, reference?: string | null, translation?: { __typename?: 'AttributeValueTranslation', name: string } | null }> };

export type ProductDataFragment = { __typename?: 'Product', id: string, name: string, description?: string | null, slug: string, variants?: Array<{ __typename?: 'ProductVariant', id: string, channelListings?: Array<{ __typename?: 'ProductVariantChannelListing', channel: { __typename?: 'Channel', slug: string } }> | null }> | null, translation?: { __typename?: 'ProductTranslation', name?: string | null, description?: string | null, slug?: string | null } | null, productType: { __typename?: 'ProductType', id: string, name: string }, category?: { __typename?: 'Category', id: string, slug: string, name: string, translation?: { __typename?: 'CategoryTranslation', name?: string | null, slug?: string | null } | null, parent?: { __typename?: 'Category', name: string, parent?: { __typename?: 'Category', name: string, parent?: { __typename?: 'Category', name: string, parent?: { __typename?: 'Category', name: string, translation?: { __typename?: 'CategoryTranslation', name?: string | null } | null } | null, translation?: { __typename?: 'CategoryTranslation', name?: string | null } | null } | null, translation?: { __typename?: 'CategoryTranslation', name?: string | null } | null } | null, translation?: { __typename?: 'CategoryTranslation', name?: string | null } | null } | null } | null, thumbnail?: { __typename?: 'Image', url: string } | null, media?: Array<{ __typename?: 'ProductMedia', url: string, type: ProductMediaType }> | null, attributes: Array<{ __typename?: 'SelectedAttribute', attribute: { __typename?: 'Attribute', name: string, inputType?: AttributeInputTypeEnum | null, translation?: { __typename?: 'AttributeTranslation', name: string } | null }, values: Array<{ __typename?: 'AttributeValue', name?: string | null, boolean?: boolean | null, value?: string | null, inputType?: AttributeInputTypeEnum | null, reference?: string | null, translation?: { __typename?: 'AttributeValueTranslation', name: string } | null }> }>, channelListings?: Array<{ __typename?: 'ProductChannelListing', visibleInListings: boolean, isPublished: boolean, publishedAt?: string | null, isAvailableForPurchase?: boolean | null, pricing?: { __typename?: 'ProductPricingInfo', priceRangeUndiscounted?: { __typename?: 'TaxedMoneyRange', start?: { __typename?: 'TaxedMoney', gross: { __typename?: 'Money', amount: number }, net: { __typename?: 'Money', amount: number } } | null, stop?: { __typename?: 'TaxedMoney', gross: { __typename?: 'Money', amount: number }, net: { __typename?: 'Money', amount: number } } | null } | null, priceRange?: { __typename?: 'TaxedMoneyRange', start?: { __typename?: 'TaxedMoney', gross: { __typename?: 'Money', amount: number }, net: { __typename?: 'Money', amount: number } } | null, stop?: { __typename?: 'TaxedMoney', gross: { __typename?: 'Money', amount: number }, net: { __typename?: 'Money', amount: number } } | null } | null } | null, channel: { __typename?: 'Channel', slug: string } }> | null, collections?: Array<{ __typename?: 'Collection', name: string, translation?: { __typename?: 'CollectionTranslation', name?: string | null } | null }> | null, metadata: Array<{ __typename?: 'MetadataItem', key: string, value: string }> };

export type ProductVariantFieldsFragment = { __typename?: 'ProductVariant', id: string, name: string, sku?: string | null, quantityAvailable?: number | null, trackInventory: boolean, metadata: Array<{ __typename?: 'MetadataItem', key: string, value: string }>, translation?: { __typename?: 'ProductVariantTranslation', name: string } | null, pricing?: { __typename?: 'VariantPricingInfo', onSale?: boolean | null, price?: { __typename?: 'TaxedMoney', gross: { __typename?: 'Money', amount: number }, net: { __typename?: 'Money', amount: number } } | null, discount?: { __typename?: 'TaxedMoney', gross: { __typename?: 'Money', amount: number }, net: { __typename?: 'Money', amount: number } } | null, priceUndiscounted?: { __typename?: 'TaxedMoney', gross: { __typename?: 'Money', amount: number }, net: { __typename?: 'Money', amount: number } } | null } | null, channelListings?: Array<{ __typename?: 'ProductVariantChannelListing', channel: { __typename?: 'Channel', slug: string }, price?: { __typename?: 'Money', amount: number } | null }> | null, attributes: Array<{ __typename?: 'SelectedAttribute', attribute: { __typename?: 'Attribute', name: string, inputType?: AttributeInputTypeEnum | null, translation?: { __typename?: 'AttributeTranslation', name: string } | null }, values: Array<{ __typename?: 'AttributeValue', name?: string | null, boolean?: boolean | null, value?: string | null, inputType?: AttributeInputTypeEnum | null, reference?: string | null, translation?: { __typename?: 'AttributeValueTranslation', name: string } | null }> }> };

type TranslationWebhookPayload_AttributeTranslation_Fragment = { __typename: 'AttributeTranslation', translatableContent?: { __typename?: 'AttributeTranslatableContent', attributeId: string } | null };

type TranslationWebhookPayload_AttributeValueTranslation_Fragment = { __typename: 'AttributeValueTranslation', translatableContent?: { __typename?: 'AttributeValueTranslatableContent', attributeValueId: string, attribute?: { __typename?: 'AttributeTranslatableContent', attributeId: string } | null } | null };

type TranslationWebhookPayload_CategoryTranslation_Fragment = { __typename: 'CategoryTranslation', translatableContent?: { __typename?: 'CategoryTranslatableContent', categoryId: string } | null };

type TranslationWebhookPayload_CollectionTranslation_Fragment = { __typename: 'CollectionTranslation', translatableContent?: { __typename?: 'CollectionTranslatableContent', collectionId: string } | null };

type TranslationWebhookPayload_MenuItemTranslation_Fragment = { __typename: 'MenuItemTranslation' };

type TranslationWebhookPayload_PageTranslation_Fragment = { __typename: 'PageTranslation', translatableContent?: { __typename?: 'PageTranslatableContent', pageId: string } | null };

type TranslationWebhookPayload_ProductMediaTranslation_Fragment = { __typename: 'ProductMediaTranslation' };

type TranslationWebhookPayload_ProductTranslation_Fragment = { __typename: 'ProductTranslation', translatableContent?: { __typename?: 'ProductTranslatableContent', productId: string } | null };

type TranslationWebhookPayload_ProductVariantTranslation_Fragment = { __typename: 'ProductVariantTranslation', translatableContent?: { __typename?: 'ProductVariantTranslatableContent', productVariantId: string } | null };

type TranslationWebhookPayload_PromotionRuleTranslation_Fragment = { __typename: 'PromotionRuleTranslation' };

type TranslationWebhookPayload_PromotionTranslation_Fragment = { __typename: 'PromotionTranslation' };

type TranslationWebhookPayload_SaleTranslation_Fragment = { __typename: 'SaleTranslation' };

type TranslationWebhookPayload_ShippingMethodTranslation_Fragment = { __typename: 'ShippingMethodTranslation' };

type TranslationWebhookPayload_VoucherTranslation_Fragment = { __typename: 'VoucherTranslation' };

export type TranslationWebhookPayloadFragment = TranslationWebhookPayload_AttributeTranslation_Fragment | TranslationWebhookPayload_AttributeValueTranslation_Fragment | TranslationWebhookPayload_CategoryTranslation_Fragment | TranslationWebhookPayload_CollectionTranslation_Fragment | TranslationWebhookPayload_MenuItemTranslation_Fragment | TranslationWebhookPayload_PageTranslation_Fragment | TranslationWebhookPayload_ProductMediaTranslation_Fragment | TranslationWebhookPayload_ProductTranslation_Fragment | TranslationWebhookPayload_ProductVariantTranslation_Fragment | TranslationWebhookPayload_PromotionRuleTranslation_Fragment | TranslationWebhookPayload_PromotionTranslation_Fragment | TranslationWebhookPayload_SaleTranslation_Fragment | TranslationWebhookPayload_ShippingMethodTranslation_Fragment | TranslationWebhookPayload_VoucherTranslation_Fragment;

export type DisableWebhookMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DisableWebhookMutation = { __typename?: 'Mutation', webhookUpdate?: { __typename?: 'WebhookUpdate', errors: Array<{ __typename?: 'WebhookError', message?: string | null }>, webhook?: { __typename?: 'Webhook', id: string, isActive: boolean } | null } | null };

export type EnableWebhookMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type EnableWebhookMutation = { __typename?: 'Mutation', webhookUpdate?: { __typename?: 'WebhookUpdate', errors: Array<{ __typename?: 'WebhookError', message?: string | null }>, webhook?: { __typename?: 'Webhook', id: string, isActive: boolean } | null } | null };

export type AttributeForFanOutQueryVariables = Exact<{
  id: Scalars['ID']['input'];
  valueIds: Array<Scalars['ID']['input']> | Scalars['ID']['input'];
  withValue: Scalars['Boolean']['input'];
}>;


export type AttributeForFanOutQuery = { __typename?: 'Query', attribute?: { __typename?: 'Attribute', slug: string, type: AttributeTypeEnum, choices?: { __typename?: 'AttributeValueCountableConnection', edges: Array<{ __typename?: 'AttributeValueCountableEdge', node: { __typename?: 'AttributeValue', slug?: string | null } }> } | null, productTypes: { __typename?: 'ProductTypeCountableConnection', edges: Array<{ __typename?: 'ProductTypeCountableEdge', node: { __typename?: 'ProductType', id: string } }> }, productVariantTypes: { __typename?: 'ProductTypeCountableConnection', edges: Array<{ __typename?: 'ProductTypeCountableEdge', node: { __typename?: 'ProductType', id: string } }> } } | null };

export type CategoriesForFanOutQueryVariables = Exact<{
  first: Scalars['Int']['input'];
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type CategoriesForFanOutQuery = { __typename?: 'Query', categories?: { __typename?: 'CategoryCountableConnection', pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null }, edges: Array<{ __typename?: 'CategoryCountableEdge', node: { __typename?: 'Category', id: string, ancestors?: { __typename?: 'CategoryCountableConnection', edges: Array<{ __typename?: 'CategoryCountableEdge', node: { __typename?: 'Category', id: string } }> } | null } }> } | null };

export type CategoriesForSyncQueryVariables = Exact<{
  ids: Array<Scalars['ID']['input']> | Scalars['ID']['input'];
  first: Scalars['Int']['input'];
  languageCode: LanguageCodeEnum;
  withTranslation: Scalars['Boolean']['input'];
}>;


export type CategoriesForSyncQuery = { __typename?: 'Query', categories?: { __typename?: 'CategoryCountableConnection', edges: Array<{ __typename?: 'CategoryCountableEdge', node: { __typename?: 'Category', id: string, name: string, slug: string, level: number, translation?: { __typename?: 'CategoryTranslation', name?: string | null, slug?: string | null } | null, ancestors?: { __typename?: 'CategoryCountableConnection', edges: Array<{ __typename?: 'CategoryCountableEdge', node: { __typename?: 'Category', id: string, name: string, slug: string, translation?: { __typename?: 'CategoryTranslation', name?: string | null, slug?: string | null } | null } }> } | null, metadata: Array<{ __typename?: 'MetadataItem', key: string, value: string }> } }> } | null };

export type CategoryIdsForBulkSyncQueryVariables = Exact<{
  first: Scalars['Int']['input'];
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type CategoryIdsForBulkSyncQuery = { __typename?: 'Query', categories?: { __typename?: 'CategoryCountableConnection', pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null }, edges: Array<{ __typename?: 'CategoryCountableEdge', node: { __typename?: 'Category', id: string } }> } | null };

export type ChannelNamesQueryVariables = Exact<{ [key: string]: never; }>;


export type ChannelNamesQuery = { __typename?: 'Query', channels?: Array<{ __typename?: 'Channel', slug: string, name: string }> | null };

export type ChannelsQueryVariables = Exact<{ [key: string]: never; }>;


export type ChannelsQuery = { __typename?: 'Query', channels?: Array<{ __typename?: 'Channel', slug: string, currencyCode: string }> | null };

export type FetchOwnWebhooksQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type FetchOwnWebhooksQuery = { __typename?: 'Query', app?: { __typename?: 'App', id: string, webhooks?: Array<{ __typename?: 'Webhook', id: string, isActive: boolean }> | null } | null };

export type PageIdsForBulkSyncQueryVariables = Exact<{
  first: Scalars['Int']['input'];
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type PageIdsForBulkSyncQuery = { __typename?: 'Query', pages?: { __typename?: 'PageCountableConnection', pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null }, edges: Array<{ __typename?: 'PageCountableEdge', node: { __typename?: 'Page', id: string } }> } | null };

export type PageIdsForFanOutQueryVariables = Exact<{
  first: Scalars['Int']['input'];
  after?: InputMaybe<Scalars['String']['input']>;
  where: PageWhereInput;
}>;


export type PageIdsForFanOutQuery = { __typename?: 'Query', pages?: { __typename?: 'PageCountableConnection', pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null }, edges: Array<{ __typename?: 'PageCountableEdge', node: { __typename?: 'Page', id: string } }> } | null };

export type PageTypesDataQueryVariables = Exact<{
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type PageTypesDataQuery = { __typename?: 'Query', pageTypes?: { __typename?: 'PageTypeCountableConnection', pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null }, edges: Array<{ __typename?: 'PageTypeCountableEdge', node: { __typename?: 'PageType', id: string, name: string, slug: string } }> } | null };

export type PageTypesForFanOutQueryVariables = Exact<{ [key: string]: never; }>;


export type PageTypesForFanOutQuery = { __typename?: 'Query', pageTypes?: { __typename?: 'PageTypeCountableConnection', edges: Array<{ __typename?: 'PageTypeCountableEdge', node: { __typename?: 'PageType', id: string, attributes?: Array<{ __typename?: 'Attribute', id: string }> | null } }> } | null };

export type PagesForSyncQueryVariables = Exact<{
  ids: Array<Scalars['ID']['input']> | Scalars['ID']['input'];
  first: Scalars['Int']['input'];
  languageCode: LanguageCodeEnum;
  withTranslation: Scalars['Boolean']['input'];
}>;


export type PagesForSyncQuery = { __typename?: 'Query', pages?: { __typename?: 'PageCountableConnection', edges: Array<{ __typename?: 'PageCountableEdge', node: { __typename?: 'Page', id: string, title: string, slug: string, content?: string | null, seoTitle?: string | null, seoDescription?: string | null, translation?: { __typename?: 'PageTranslation', title?: string | null, content?: string | null, slug?: string | null, seoTitle?: string | null, seoDescription?: string | null } | null, pageType: { __typename?: 'PageType', id: string }, metadata: Array<{ __typename?: 'MetadataItem', key: string, value: string }>, attributes: Array<{ __typename?: 'SelectedAttribute', attribute: { __typename?: 'Attribute', name: string, inputType?: AttributeInputTypeEnum | null, translation?: { __typename?: 'AttributeTranslation', name: string } | null }, values: Array<{ __typename?: 'AttributeValue', name?: string | null, boolean?: boolean | null, value?: string | null, inputType?: AttributeInputTypeEnum | null, reference?: string | null, translation?: { __typename?: 'AttributeValueTranslation', name: string } | null }> }> } }> } | null };

export type ProductIdsForBulkSyncQueryVariables = Exact<{
  first: Scalars['Int']['input'];
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type ProductIdsForBulkSyncQuery = { __typename?: 'Query', products?: { __typename?: 'ProductCountableConnection', pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null }, edges: Array<{ __typename?: 'ProductCountableEdge', node: { __typename?: 'Product', id: string } }> } | null };

export type ProductIdsForFanOutQueryVariables = Exact<{
  first: Scalars['Int']['input'];
  after?: InputMaybe<Scalars['String']['input']>;
  where: ProductWhereInput;
}>;


export type ProductIdsForFanOutQuery = { __typename?: 'Query', products?: { __typename?: 'ProductCountableConnection', pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null }, edges: Array<{ __typename?: 'ProductCountableEdge', node: { __typename?: 'Product', id: string } }> } | null };

export type ProductsForSyncQueryVariables = Exact<{
  ids: Array<Scalars['ID']['input']> | Scalars['ID']['input'];
  channel: Scalars['String']['input'];
  first: Scalars['Int']['input'];
  languageCode: LanguageCodeEnum;
  withTranslation: Scalars['Boolean']['input'];
}>;


export type ProductsForSyncQuery = { __typename?: 'Query', products?: { __typename?: 'ProductCountableConnection', edges: Array<{ __typename?: 'ProductCountableEdge', node: { __typename?: 'Product', id: string, name: string, description?: string | null, slug: string, variants?: Array<{ __typename?: 'ProductVariant', id: string, name: string, sku?: string | null, quantityAvailable?: number | null, trackInventory: boolean, channelListings?: Array<{ __typename?: 'ProductVariantChannelListing', channel: { __typename?: 'Channel', slug: string }, price?: { __typename?: 'Money', amount: number } | null }> | null, metadata: Array<{ __typename?: 'MetadataItem', key: string, value: string }>, translation?: { __typename?: 'ProductVariantTranslation', name: string } | null, pricing?: { __typename?: 'VariantPricingInfo', onSale?: boolean | null, price?: { __typename?: 'TaxedMoney', gross: { __typename?: 'Money', amount: number }, net: { __typename?: 'Money', amount: number } } | null, discount?: { __typename?: 'TaxedMoney', gross: { __typename?: 'Money', amount: number }, net: { __typename?: 'Money', amount: number } } | null, priceUndiscounted?: { __typename?: 'TaxedMoney', gross: { __typename?: 'Money', amount: number }, net: { __typename?: 'Money', amount: number } } | null } | null, attributes: Array<{ __typename?: 'SelectedAttribute', attribute: { __typename?: 'Attribute', name: string, inputType?: AttributeInputTypeEnum | null, translation?: { __typename?: 'AttributeTranslation', name: string } | null }, values: Array<{ __typename?: 'AttributeValue', name?: string | null, boolean?: boolean | null, value?: string | null, inputType?: AttributeInputTypeEnum | null, reference?: string | null, translation?: { __typename?: 'AttributeValueTranslation', name: string } | null }> }> }> | null, translation?: { __typename?: 'ProductTranslation', name?: string | null, description?: string | null, slug?: string | null } | null, productType: { __typename?: 'ProductType', id: string, name: string }, category?: { __typename?: 'Category', id: string, slug: string, name: string, translation?: { __typename?: 'CategoryTranslation', name?: string | null, slug?: string | null } | null, parent?: { __typename?: 'Category', name: string, parent?: { __typename?: 'Category', name: string, parent?: { __typename?: 'Category', name: string, parent?: { __typename?: 'Category', name: string, translation?: { __typename?: 'CategoryTranslation', name?: string | null } | null } | null, translation?: { __typename?: 'CategoryTranslation', name?: string | null } | null } | null, translation?: { __typename?: 'CategoryTranslation', name?: string | null } | null } | null, translation?: { __typename?: 'CategoryTranslation', name?: string | null } | null } | null } | null, thumbnail?: { __typename?: 'Image', url: string } | null, media?: Array<{ __typename?: 'ProductMedia', url: string, type: ProductMediaType }> | null, attributes: Array<{ __typename?: 'SelectedAttribute', attribute: { __typename?: 'Attribute', name: string, inputType?: AttributeInputTypeEnum | null, translation?: { __typename?: 'AttributeTranslation', name: string } | null }, values: Array<{ __typename?: 'AttributeValue', name?: string | null, boolean?: boolean | null, value?: string | null, inputType?: AttributeInputTypeEnum | null, reference?: string | null, translation?: { __typename?: 'AttributeValueTranslation', name: string } | null }> }>, channelListings?: Array<{ __typename?: 'ProductChannelListing', visibleInListings: boolean, isPublished: boolean, publishedAt?: string | null, isAvailableForPurchase?: boolean | null, pricing?: { __typename?: 'ProductPricingInfo', priceRangeUndiscounted?: { __typename?: 'TaxedMoneyRange', start?: { __typename?: 'TaxedMoney', gross: { __typename?: 'Money', amount: number }, net: { __typename?: 'Money', amount: number } } | null, stop?: { __typename?: 'TaxedMoney', gross: { __typename?: 'Money', amount: number }, net: { __typename?: 'Money', amount: number } } | null } | null, priceRange?: { __typename?: 'TaxedMoneyRange', start?: { __typename?: 'TaxedMoney', gross: { __typename?: 'Money', amount: number }, net: { __typename?: 'Money', amount: number } } | null, stop?: { __typename?: 'TaxedMoney', gross: { __typename?: 'Money', amount: number }, net: { __typename?: 'Money', amount: number } } | null } | null } | null, channel: { __typename?: 'Channel', slug: string } }> | null, collections?: Array<{ __typename?: 'Collection', name: string, translation?: { __typename?: 'CollectionTranslation', name?: string | null } | null }> | null, metadata: Array<{ __typename?: 'MetadataItem', key: string, value: string }> } }> } | null };

export type ReferencedObjectTranslationsQueryVariables = Exact<{
  first: Scalars['Int']['input'];
  languageCode: LanguageCodeEnum;
  productIds: Array<Scalars['ID']['input']> | Scalars['ID']['input'];
  withProducts: Scalars['Boolean']['input'];
  variantIds: Array<Scalars['ID']['input']> | Scalars['ID']['input'];
  withVariants: Scalars['Boolean']['input'];
  pageIds: Array<Scalars['ID']['input']> | Scalars['ID']['input'];
  withPages: Scalars['Boolean']['input'];
  categoryIds: Array<Scalars['ID']['input']> | Scalars['ID']['input'];
  withCategories: Scalars['Boolean']['input'];
  collectionIds: Array<Scalars['ID']['input']> | Scalars['ID']['input'];
  withCollections: Scalars['Boolean']['input'];
}>;


export type ReferencedObjectTranslationsQuery = { __typename?: 'Query', products?: { __typename?: 'ProductCountableConnection', edges: Array<{ __typename?: 'ProductCountableEdge', node: { __typename?: 'Product', id: string, translation?: { __typename?: 'ProductTranslation', name?: string | null } | null } }> } | null, productVariants?: { __typename?: 'ProductVariantCountableConnection', edges: Array<{ __typename?: 'ProductVariantCountableEdge', node: { __typename?: 'ProductVariant', id: string, name: string, translation?: { __typename?: 'ProductVariantTranslation', name: string } | null, product: { __typename?: 'Product', name: string, translation?: { __typename?: 'ProductTranslation', name?: string | null } | null } } }> } | null, pages?: { __typename?: 'PageCountableConnection', edges: Array<{ __typename?: 'PageCountableEdge', node: { __typename?: 'Page', id: string, translation?: { __typename?: 'PageTranslation', title?: string | null } | null } }> } | null, categories?: { __typename?: 'CategoryCountableConnection', edges: Array<{ __typename?: 'CategoryCountableEdge', node: { __typename?: 'Category', id: string, translation?: { __typename?: 'CategoryTranslation', name?: string | null } | null } }> } | null, collections?: { __typename?: 'CollectionCountableConnection', edges: Array<{ __typename?: 'CollectionCountableEdge', node: { __typename?: 'Collection', id: string, translation?: { __typename?: 'CollectionTranslation', name?: string | null } | null } }> } | null };

export type ShopLanguagesQueryVariables = Exact<{ [key: string]: never; }>;


export type ShopLanguagesQuery = { __typename?: 'Query', shop: { __typename?: 'Shop', languages: Array<{ __typename?: 'LanguageDisplay', code: LanguageCodeEnum, language: string }> } };

export type ShopVersionQueryVariables = Exact<{ [key: string]: never; }>;


export type ShopVersionQuery = { __typename?: 'Query', shop: { __typename?: 'Shop', version: string } };

export type TranslationSyncStatusQueryVariables = Exact<{ [key: string]: never; }>;


export type TranslationSyncStatusQuery = { __typename?: 'Query', app?: { __typename?: 'App', permissions?: Array<{ __typename?: 'Permission', code: PermissionEnum }> | null, webhooks?: Array<{ __typename?: 'Webhook', name?: string | null, isActive: boolean, targetUrl: string }> | null } | null };

export type VariantProductForFanOutQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type VariantProductForFanOutQuery = { __typename?: 'Query', productVariant?: { __typename?: 'ProductVariant', product: { __typename?: 'Product', id: string } } | null };

export type VariantsPurchasabilityQueryVariables = Exact<{
  ids?: InputMaybe<Array<Scalars['ID']['input']> | Scalars['ID']['input']>;
  first: Scalars['Int']['input'];
}>;


export type VariantsPurchasabilityQuery = { __typename?: 'Query', productVariants?: { __typename?: 'ProductVariantCountableConnection', edges: Array<{ __typename?: 'ProductVariantCountableEdge', node: { __typename?: 'ProductVariant', id: string, channelListings?: Array<{ __typename?: 'ProductVariantChannelListing', isAvailableForPurchase: boolean, channel: { __typename?: 'Channel', slug: string } }> | null } }> } | null };

export type CategoryCreatedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type CategoryCreatedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated', category?: { __typename?: 'Category', id: string } | null } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type CategoryDeletedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type CategoryDeletedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted', category?: { __typename?: 'Category', id: string } | null } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type CategoryUpdatedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type CategoryUpdatedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated', category?: { __typename?: 'Category', id: string } | null } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type PageCreatedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type PageCreatedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated', page?: { __typename?: 'Page', id: string } | null } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type PageDeletedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type PageDeletedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted', page?: { __typename?: 'Page', id: string } | null } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type PageUpdatedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type PageUpdatedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated', page?: { __typename?: 'Page', id: string } | null } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type ProductCreatedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type ProductCreatedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated', product?: { __typename?: 'Product', id: string } | null } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type ProductDeletedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type ProductDeletedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted', product?: { __typename?: 'Product', id: string, variants?: Array<{ __typename?: 'ProductVariant', id: string }> | null } | null } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type ProductUpdatedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type ProductUpdatedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated', product?: { __typename?: 'Product', id: string } | null } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type ProductVariantBackInStockSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type ProductVariantBackInStockSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock', productVariant?: { __typename?: 'ProductVariant', id: string, product: { __typename?: 'Product', id: string } } | null } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type ProductVariantCreatedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type ProductVariantCreatedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated', productVariant?: { __typename?: 'ProductVariant', id: string, product: { __typename?: 'Product', id: string } } | null } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type ProductVariantDeletedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type ProductVariantDeletedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted', productVariant?: { __typename?: 'ProductVariant', id: string, product: { __typename?: 'Product', id: string } } | null } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type ProductVariantDiscountedPriceUpdatedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type ProductVariantDiscountedPriceUpdatedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated', productVariant: { __typename?: 'ProductVariant', id: string, product: { __typename?: 'Product', id: string } } } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type ProductVariantOutOfStockSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type ProductVariantOutOfStockSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock', productVariant?: { __typename?: 'ProductVariant', id: string, product: { __typename?: 'Product', id: string } } | null } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type ProductVariantStockUpdatedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type ProductVariantStockUpdatedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated', productVariant?: { __typename?: 'ProductVariant', id: string, product: { __typename?: 'Product', id: string } } | null } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type ProductVariantUpdatedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type ProductVariantUpdatedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated', productVariant?: { __typename?: 'ProductVariant', id: string, product: { __typename?: 'Product', id: string } } | null } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type TranslationCreatedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type TranslationCreatedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated', translation?: { __typename: 'AttributeTranslation', translatableContent?: { __typename?: 'AttributeTranslatableContent', attributeId: string } | null } | { __typename: 'AttributeValueTranslation', translatableContent?: { __typename?: 'AttributeValueTranslatableContent', attributeValueId: string, attribute?: { __typename?: 'AttributeTranslatableContent', attributeId: string } | null } | null } | { __typename: 'CategoryTranslation', translatableContent?: { __typename?: 'CategoryTranslatableContent', categoryId: string } | null } | { __typename: 'CollectionTranslation', translatableContent?: { __typename?: 'CollectionTranslatableContent', collectionId: string } | null } | { __typename: 'MenuItemTranslation' } | { __typename: 'PageTranslation', translatableContent?: { __typename?: 'PageTranslatableContent', pageId: string } | null } | { __typename: 'ProductMediaTranslation' } | { __typename: 'ProductTranslation', translatableContent?: { __typename?: 'ProductTranslatableContent', productId: string } | null } | { __typename: 'ProductVariantTranslation', translatableContent?: { __typename?: 'ProductVariantTranslatableContent', productVariantId: string } | null } | { __typename: 'PromotionRuleTranslation' } | { __typename: 'PromotionTranslation' } | { __typename: 'SaleTranslation' } | { __typename: 'ShippingMethodTranslation' } | { __typename: 'VoucherTranslation' } | null } | { __typename: 'TranslationUpdated' } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export type TranslationUpdatedSubscriptionVariables = Exact<{ [key: string]: never; }>;


export type TranslationUpdatedSubscription = { __typename?: 'Subscription', event?: { __typename: 'AccountChangeEmailRequested' } | { __typename: 'AccountConfirmationRequested' } | { __typename: 'AccountConfirmed' } | { __typename: 'AccountDeleteRequested' } | { __typename: 'AccountDeleted' } | { __typename: 'AccountEmailChanged' } | { __typename: 'AccountSetPasswordRequested' } | { __typename: 'AddressCreated' } | { __typename: 'AddressDeleted' } | { __typename: 'AddressUpdated' } | { __typename: 'AppDeleted' } | { __typename: 'AppInstalled' } | { __typename: 'AppStatusChanged' } | { __typename: 'AppUpdated' } | { __typename: 'AttributeCreated' } | { __typename: 'AttributeDeleted' } | { __typename: 'AttributeUpdated' } | { __typename: 'AttributeValueCreated' } | { __typename: 'AttributeValueDeleted' } | { __typename: 'AttributeValueUpdated' } | { __typename: 'CalculateTaxes' } | { __typename: 'CategoryCreated' } | { __typename: 'CategoryDeleted' } | { __typename: 'CategoryUpdated' } | { __typename: 'ChannelCreated' } | { __typename: 'ChannelDeleted' } | { __typename: 'ChannelMetadataUpdated' } | { __typename: 'ChannelStatusChanged' } | { __typename: 'ChannelUpdated' } | { __typename: 'CheckoutCreated' } | { __typename: 'CheckoutFilterShippingMethods' } | { __typename: 'CheckoutFullyAuthorized' } | { __typename: 'CheckoutFullyPaid' } | { __typename: 'CheckoutMetadataUpdated' } | { __typename: 'CheckoutUpdated' } | { __typename: 'CollectionCreated' } | { __typename: 'CollectionDeleted' } | { __typename: 'CollectionMetadataUpdated' } | { __typename: 'CollectionUpdated' } | { __typename: 'CustomerCreated' } | { __typename: 'CustomerDeleted' } | { __typename: 'CustomerMetadataUpdated' } | { __typename: 'CustomerTypeCreated' } | { __typename: 'CustomerTypeDeleted' } | { __typename: 'CustomerTypeUpdated' } | { __typename: 'CustomerUpdated' } | { __typename: 'DraftOrderCreated' } | { __typename: 'DraftOrderDeleted' } | { __typename: 'DraftOrderUpdated' } | { __typename: 'FulfillmentApproved' } | { __typename: 'FulfillmentCanceled' } | { __typename: 'FulfillmentCreated' } | { __typename: 'FulfillmentMetadataUpdated' } | { __typename: 'FulfillmentTrackingNumberUpdated' } | { __typename: 'GiftCardCreated' } | { __typename: 'GiftCardDeleted' } | { __typename: 'GiftCardExportCompleted' } | { __typename: 'GiftCardMetadataUpdated' } | { __typename: 'GiftCardSent' } | { __typename: 'GiftCardStatusChanged' } | { __typename: 'GiftCardUpdated' } | { __typename: 'InvoiceDeleted' } | { __typename: 'InvoiceRequested' } | { __typename: 'InvoiceSent' } | { __typename: 'ListStoredPaymentMethods' } | { __typename: 'MenuCreated' } | { __typename: 'MenuDeleted' } | { __typename: 'MenuItemCreated' } | { __typename: 'MenuItemDeleted' } | { __typename: 'MenuItemUpdated' } | { __typename: 'MenuUpdated' } | { __typename: 'OrderBulkCreated' } | { __typename: 'OrderCancelled' } | { __typename: 'OrderConfirmed' } | { __typename: 'OrderCreated' } | { __typename: 'OrderExpired' } | { __typename: 'OrderFilterShippingMethods' } | { __typename: 'OrderFulfilled' } | { __typename: 'OrderFullyPaid' } | { __typename: 'OrderFullyRefunded' } | { __typename: 'OrderMetadataUpdated' } | { __typename: 'OrderPaid' } | { __typename: 'OrderRefunded' } | { __typename: 'OrderUpdated' } | { __typename: 'PageCreated' } | { __typename: 'PageDeleted' } | { __typename: 'PageTypeCreated' } | { __typename: 'PageTypeDeleted' } | { __typename: 'PageTypeUpdated' } | { __typename: 'PageUpdated' } | { __typename: 'PaymentAuthorize' } | { __typename: 'PaymentCaptureEvent' } | { __typename: 'PaymentConfirmEvent' } | { __typename: 'PaymentGatewayInitializeSession' } | { __typename: 'PaymentGatewayInitializeTokenizationSession' } | { __typename: 'PaymentListGateways' } | { __typename: 'PaymentMethodInitializeTokenizationSession' } | { __typename: 'PaymentMethodProcessTokenizationSession' } | { __typename: 'PaymentProcessEvent' } | { __typename: 'PaymentRefundEvent' } | { __typename: 'PaymentVoidEvent' } | { __typename: 'PermissionGroupCreated' } | { __typename: 'PermissionGroupDeleted' } | { __typename: 'PermissionGroupUpdated' } | { __typename: 'ProductCreated' } | { __typename: 'ProductDeleted' } | { __typename: 'ProductExportCompleted' } | { __typename: 'ProductMediaCreated' } | { __typename: 'ProductMediaDeleted' } | { __typename: 'ProductMediaUpdated' } | { __typename: 'ProductMetadataUpdated' } | { __typename: 'ProductUpdated' } | { __typename: 'ProductVariantBackInStock' } | { __typename: 'ProductVariantBackInStockForClickAndCollect' } | { __typename: 'ProductVariantBackInStockInChannel' } | { __typename: 'ProductVariantCreated' } | { __typename: 'ProductVariantDeleted' } | { __typename: 'ProductVariantDiscountedPriceUpdated' } | { __typename: 'ProductVariantMetadataUpdated' } | { __typename: 'ProductVariantOutOfStock' } | { __typename: 'ProductVariantOutOfStockForClickAndCollect' } | { __typename: 'ProductVariantOutOfStockInChannel' } | { __typename: 'ProductVariantStockUpdated' } | { __typename: 'ProductVariantUpdated' } | { __typename: 'PromotionCreated' } | { __typename: 'PromotionDeleted' } | { __typename: 'PromotionEnded' } | { __typename: 'PromotionRuleCreated' } | { __typename: 'PromotionRuleDeleted' } | { __typename: 'PromotionRuleUpdated' } | { __typename: 'PromotionStarted' } | { __typename: 'PromotionUpdated' } | { __typename: 'SaleCreated' } | { __typename: 'SaleDeleted' } | { __typename: 'SaleToggle' } | { __typename: 'SaleUpdated' } | { __typename: 'ShippingListMethodsForCheckout' } | { __typename: 'ShippingPriceCreated' } | { __typename: 'ShippingPriceDeleted' } | { __typename: 'ShippingPriceUpdated' } | { __typename: 'ShippingZoneCreated' } | { __typename: 'ShippingZoneDeleted' } | { __typename: 'ShippingZoneMetadataUpdated' } | { __typename: 'ShippingZoneUpdated' } | { __typename: 'ShopMetadataUpdated' } | { __typename: 'StaffCreated' } | { __typename: 'StaffDeleted' } | { __typename: 'StaffSetPasswordRequested' } | { __typename: 'StaffUpdated' } | { __typename: 'StoredPaymentMethodDeleteRequested' } | { __typename: 'ThumbnailCreated' } | { __typename: 'TransactionCancelationRequested' } | { __typename: 'TransactionChargeRequested' } | { __typename: 'TransactionInitializeSession' } | { __typename: 'TransactionItemMetadataUpdated' } | { __typename: 'TransactionProcessSession' } | { __typename: 'TransactionRefundRequested' } | { __typename: 'TranslationCreated' } | { __typename: 'TranslationUpdated', translation?: { __typename: 'AttributeTranslation', translatableContent?: { __typename?: 'AttributeTranslatableContent', attributeId: string } | null } | { __typename: 'AttributeValueTranslation', translatableContent?: { __typename?: 'AttributeValueTranslatableContent', attributeValueId: string, attribute?: { __typename?: 'AttributeTranslatableContent', attributeId: string } | null } | null } | { __typename: 'CategoryTranslation', translatableContent?: { __typename?: 'CategoryTranslatableContent', categoryId: string } | null } | { __typename: 'CollectionTranslation', translatableContent?: { __typename?: 'CollectionTranslatableContent', collectionId: string } | null } | { __typename: 'MenuItemTranslation' } | { __typename: 'PageTranslation', translatableContent?: { __typename?: 'PageTranslatableContent', pageId: string } | null } | { __typename: 'ProductMediaTranslation' } | { __typename: 'ProductTranslation', translatableContent?: { __typename?: 'ProductTranslatableContent', productId: string } | null } | { __typename: 'ProductVariantTranslation', translatableContent?: { __typename?: 'ProductVariantTranslatableContent', productVariantId: string } | null } | { __typename: 'PromotionRuleTranslation' } | { __typename: 'PromotionTranslation' } | { __typename: 'SaleTranslation' } | { __typename: 'ShippingMethodTranslation' } | { __typename: 'VoucherTranslation' } | null } | { __typename: 'VoucherCodeExportCompleted' } | { __typename: 'VoucherCodesCreated' } | { __typename: 'VoucherCodesDeleted' } | { __typename: 'VoucherCreated' } | { __typename: 'VoucherDeleted' } | { __typename: 'VoucherMetadataUpdated' } | { __typename: 'VoucherUpdated' } | { __typename: 'WarehouseCreated' } | { __typename: 'WarehouseDeleted' } | { __typename: 'WarehouseMetadataUpdated' } | { __typename: 'WarehouseUpdated' } | null };

export const UntypedMetadataItemFragmentDoc = gql`
    fragment MetadataItem on MetadataItem {
  key
  value
}
    `;
export const UntypedCategoryDataFragmentDoc = gql`
    fragment CategoryData on Category {
  id
  name
  slug
  translation(languageCode: $languageCode) @include(if: $withTranslation) {
    name
    slug
  }
  level
  ancestors(first: 100) {
    edges {
      node {
        id
        name
        slug
        translation(languageCode: $languageCode) @include(if: $withTranslation) {
          name
          slug
        }
      }
    }
  }
  metadata {
    ...MetadataItem
  }
}
    `;
export const UntypedOwnWebhookFragmentDoc = gql`
    fragment OwnWebhook on Webhook {
  id
  isActive
}
    `;
export const UntypedProductAttributesDataFragmentDoc = gql`
    fragment ProductAttributesData on SelectedAttribute {
  attribute {
    name
    inputType
    translation(languageCode: $languageCode) @include(if: $withTranslation) {
      name
    }
  }
  values {
    name
    boolean
    value
    inputType
    reference
    translation(languageCode: $languageCode) @include(if: $withTranslation) {
      name
    }
  }
}
    `;
export const UntypedPageDataFragmentDoc = gql`
    fragment PageData on Page {
  id
  title
  slug
  content
  seoTitle
  seoDescription
  translation(languageCode: $languageCode) @include(if: $withTranslation) {
    title
    content
    slug
    seoTitle
    seoDescription
  }
  pageType {
    id
  }
  metadata {
    ...MetadataItem
  }
  attributes {
    ...ProductAttributesData
  }
}
    `;
export const UntypedCategoryNameTranslatedFragmentDoc = gql`
    fragment CategoryNameTranslated on Category {
  name
  translation(languageCode: $languageCode) @include(if: $withTranslation) {
    name
  }
}
    `;
export const UntypedProductDataFragmentDoc = gql`
    fragment ProductData on Product {
  variants {
    id
    channelListings {
      channel {
        slug
      }
    }
  }
  id
  name
  description
  slug
  translation(languageCode: $languageCode) @include(if: $withTranslation) {
    name
    description
    slug
  }
  productType {
    id
    name
  }
  category {
    id
    slug
    name
    translation(languageCode: $languageCode) @include(if: $withTranslation) {
      name
      slug
    }
    parent {
      ...CategoryNameTranslated
      parent {
        ...CategoryNameTranslated
        parent {
          ...CategoryNameTranslated
          parent {
            ...CategoryNameTranslated
          }
        }
      }
    }
  }
  thumbnail {
    url
  }
  media {
    url
    type
  }
  attributes {
    ...ProductAttributesData
  }
  channelListings {
    pricing {
      priceRangeUndiscounted {
        start {
          gross {
            amount
          }
          net {
            amount
          }
        }
        stop {
          gross {
            amount
          }
          net {
            amount
          }
        }
      }
      priceRange {
        start {
          gross {
            amount
          }
          net {
            amount
          }
        }
        stop {
          gross {
            amount
          }
          net {
            amount
          }
        }
      }
    }
    visibleInListings
    isPublished
    publishedAt
    isAvailableForPurchase
    channel {
      slug
    }
  }
  collections {
    name
    translation(languageCode: $languageCode) @include(if: $withTranslation) {
      name
    }
  }
  metadata {
    ...MetadataItem
  }
}
    `;
export const UntypedProductVariantFieldsFragmentDoc = gql`
    fragment ProductVariantFields on ProductVariant {
  metadata {
    ...MetadataItem
  }
  id
  name
  translation(languageCode: $languageCode) @include(if: $withTranslation) {
    name
  }
  sku
  pricing {
    price {
      gross {
        amount
      }
      net {
        amount
      }
    }
    discount {
      gross {
        amount
      }
      net {
        amount
      }
    }
    onSale
    priceUndiscounted {
      gross {
        amount
      }
      net {
        amount
      }
    }
  }
  quantityAvailable
  trackInventory
  channelListings {
    channel {
      slug
    }
    price {
      amount
    }
  }
  attributes {
    ...ProductAttributesData
  }
}
    `;
export const UntypedTranslationWebhookPayloadFragmentDoc = gql`
    fragment TranslationWebhookPayload on TranslationTypes {
  __typename
  ... on ProductTranslation {
    translatableContent {
      productId
    }
  }
  ... on ProductVariantTranslation {
    translatableContent {
      productVariantId
    }
  }
  ... on CategoryTranslation {
    translatableContent {
      categoryId
    }
  }
  ... on CollectionTranslation {
    translatableContent {
      collectionId
    }
  }
  ... on PageTranslation {
    translatableContent {
      pageId
    }
  }
  ... on AttributeTranslation {
    translatableContent {
      attributeId
    }
  }
  ... on AttributeValueTranslation {
    translatableContent {
      attributeValueId
      attribute {
        attributeId
      }
    }
  }
}
    `;
export const UntypedDisableWebhookDocument = gql`
    mutation DisableWebhook($id: ID!) {
  webhookUpdate(id: $id, input: {isActive: false}) {
    errors {
      message
    }
    webhook {
      id
      isActive
    }
  }
}
    `;
export const UntypedEnableWebhookDocument = gql`
    mutation EnableWebhook($id: ID!) {
  webhookUpdate(id: $id, input: {isActive: true}) {
    errors {
      message
    }
    webhook {
      id
      isActive
    }
  }
}
    `;
export const UntypedAttributeForFanOutDocument = gql`
    query AttributeForFanOut($id: ID!, $valueIds: [ID!]!, $withValue: Boolean!) {
  attribute(id: $id) {
    slug
    type
    choices(first: 1, where: {ids: $valueIds}) @include(if: $withValue) {
      edges {
        node {
          slug
        }
      }
    }
    productTypes(first: 100) {
      edges {
        node {
          id
        }
      }
    }
    productVariantTypes(first: 100) {
      edges {
        node {
          id
        }
      }
    }
  }
}
    `;
export const UntypedCategoriesForFanOutDocument = gql`
    query CategoriesForFanOut($first: Int!, $after: String) {
  categories(first: $first, after: $after) {
    pageInfo {
      hasNextPage
      endCursor
    }
    edges {
      node {
        id
        ancestors(first: 100) {
          edges {
            node {
              id
            }
          }
        }
      }
    }
  }
}
    `;
export const UntypedCategoriesForSyncDocument = gql`
    query CategoriesForSync($ids: [ID!]!, $first: Int!, $languageCode: LanguageCodeEnum!, $withTranslation: Boolean!) {
  categories(first: $first, where: {ids: $ids}) {
    edges {
      node {
        ...CategoryData
      }
    }
  }
}
    ${UntypedCategoryDataFragmentDoc}
${UntypedMetadataItemFragmentDoc}`;
export const UntypedCategoryIdsForBulkSyncDocument = gql`
    query CategoryIdsForBulkSync($first: Int!, $after: String) {
  categories(first: $first, after: $after) {
    pageInfo {
      hasNextPage
      endCursor
    }
    edges {
      node {
        id
      }
    }
  }
}
    `;
export const UntypedChannelNamesDocument = gql`
    query ChannelNames {
  channels {
    slug
    name
  }
}
    `;
export const UntypedChannelsDocument = gql`
    query Channels {
  channels {
    slug
    currencyCode
  }
}
    `;
export const UntypedFetchOwnWebhooksDocument = gql`
    query FetchOwnWebhooks($id: ID!) {
  app(id: $id) {
    id
    webhooks {
      ...OwnWebhook
    }
  }
}
    ${UntypedOwnWebhookFragmentDoc}`;
export const UntypedPageIdsForBulkSyncDocument = gql`
    query PageIdsForBulkSync($first: Int!, $after: String) {
  pages(first: $first, after: $after, sortBy: {field: CREATED_AT, direction: ASC}) {
    pageInfo {
      hasNextPage
      endCursor
    }
    edges {
      node {
        id
      }
    }
  }
}
    `;
export const UntypedPageIdsForFanOutDocument = gql`
    query PageIdsForFanOut($first: Int!, $after: String, $where: PageWhereInput!) {
  pages(first: $first, after: $after, where: $where) {
    pageInfo {
      hasNextPage
      endCursor
    }
    edges {
      node {
        id
      }
    }
  }
}
    `;
export const UntypedPageTypesDataDocument = gql`
    query PageTypesData($first: Int, $after: String) {
  pageTypes(first: $first, after: $after) {
    pageInfo {
      hasNextPage
      endCursor
    }
    edges {
      node {
        id
        name
        slug
      }
    }
  }
}
    `;
export const UntypedPageTypesForFanOutDocument = gql`
    query PageTypesForFanOut {
  pageTypes(first: 100) {
    edges {
      node {
        id
        attributes {
          id
        }
      }
    }
  }
}
    `;
export const UntypedPagesForSyncDocument = gql`
    query PagesForSync($ids: [ID!]!, $first: Int!, $languageCode: LanguageCodeEnum!, $withTranslation: Boolean!) {
  pages(first: $first, where: {ids: $ids}) {
    edges {
      node {
        ...PageData
      }
    }
  }
}
    ${UntypedPageDataFragmentDoc}
${UntypedMetadataItemFragmentDoc}
${UntypedProductAttributesDataFragmentDoc}`;
export const UntypedProductIdsForBulkSyncDocument = gql`
    query ProductIdsForBulkSync($first: Int!, $after: String) {
  products(
    first: $first
    after: $after
    sortBy: {field: CREATED_AT, direction: ASC}
  ) {
    pageInfo {
      hasNextPage
      endCursor
    }
    edges {
      node {
        id
      }
    }
  }
}
    `;
export const UntypedProductIdsForFanOutDocument = gql`
    query ProductIdsForFanOut($first: Int!, $after: String, $where: ProductWhereInput!) {
  products(first: $first, after: $after, where: $where) {
    pageInfo {
      hasNextPage
      endCursor
    }
    edges {
      node {
        id
      }
    }
  }
}
    `;
export const UntypedProductsForSyncDocument = gql`
    query ProductsForSync($ids: [ID!]!, $channel: String!, $first: Int!, $languageCode: LanguageCodeEnum!, $withTranslation: Boolean!) {
  products(first: $first, channel: $channel, where: {ids: $ids}) {
    edges {
      node {
        ...ProductData
        variants {
          ...ProductVariantFields
        }
      }
    }
  }
}
    ${UntypedProductDataFragmentDoc}
${UntypedCategoryNameTranslatedFragmentDoc}
${UntypedProductAttributesDataFragmentDoc}
${UntypedMetadataItemFragmentDoc}
${UntypedProductVariantFieldsFragmentDoc}`;
export const UntypedReferencedObjectTranslationsDocument = gql`
    query ReferencedObjectTranslations($first: Int!, $languageCode: LanguageCodeEnum!, $productIds: [ID!]!, $withProducts: Boolean!, $variantIds: [ID!]!, $withVariants: Boolean!, $pageIds: [ID!]!, $withPages: Boolean!, $categoryIds: [ID!]!, $withCategories: Boolean!, $collectionIds: [ID!]!, $withCollections: Boolean!) {
  products(first: $first, where: {ids: $productIds}) @include(if: $withProducts) {
    edges {
      node {
        id
        translation(languageCode: $languageCode) {
          name
        }
      }
    }
  }
  productVariants(first: $first, ids: $variantIds) @include(if: $withVariants) {
    edges {
      node {
        id
        name
        translation(languageCode: $languageCode) {
          name
        }
        product {
          name
          translation(languageCode: $languageCode) {
            name
          }
        }
      }
    }
  }
  pages(first: $first, where: {ids: $pageIds}) @include(if: $withPages) {
    edges {
      node {
        id
        translation(languageCode: $languageCode) {
          title
        }
      }
    }
  }
  categories(first: $first, where: {ids: $categoryIds}) @include(if: $withCategories) {
    edges {
      node {
        id
        translation(languageCode: $languageCode) {
          name
        }
      }
    }
  }
  collections(first: $first, where: {ids: $collectionIds}) @include(if: $withCollections) {
    edges {
      node {
        id
        translation(languageCode: $languageCode) {
          name
        }
      }
    }
  }
}
    `;
export const UntypedShopLanguagesDocument = gql`
    query ShopLanguages {
  shop {
    languages {
      code
      language
    }
  }
}
    `;
export const UntypedShopVersionDocument = gql`
    query ShopVersion {
  shop {
    version
  }
}
    `;
export const UntypedTranslationSyncStatusDocument = gql`
    query TranslationSyncStatus {
  app {
    permissions {
      code
    }
    webhooks {
      name
      isActive
      targetUrl
    }
  }
}
    `;
export const UntypedVariantProductForFanOutDocument = gql`
    query VariantProductForFanOut($id: ID!) {
  productVariant(id: $id) {
    product {
      id
    }
  }
}
    `;
export const UntypedVariantsPurchasabilityDocument = gql`
    query VariantsPurchasability($ids: [ID!], $first: Int!) {
  productVariants(ids: $ids, first: $first) {
    edges {
      node {
        id
        channelListings {
          channel {
            slug
          }
          isAvailableForPurchase
        }
      }
    }
  }
}
    `;
export const UntypedCategoryCreatedDocument = gql`
    subscription CategoryCreated {
  event {
    __typename
    ... on CategoryCreated {
      __typename
      category {
        id
      }
    }
  }
}
    `;
export const UntypedCategoryDeletedDocument = gql`
    subscription CategoryDeleted {
  event {
    __typename
    ... on CategoryDeleted {
      __typename
      category {
        id
      }
    }
  }
}
    `;
export const UntypedCategoryUpdatedDocument = gql`
    subscription CategoryUpdated {
  event {
    __typename
    ... on CategoryUpdated {
      __typename
      category {
        id
      }
    }
  }
}
    `;
export const UntypedPageCreatedDocument = gql`
    subscription PageCreated {
  event {
    __typename
    ... on PageCreated {
      __typename
      page {
        id
      }
    }
  }
}
    `;
export const UntypedPageDeletedDocument = gql`
    subscription PageDeleted {
  event {
    __typename
    ... on PageDeleted {
      __typename
      page {
        id
      }
    }
  }
}
    `;
export const UntypedPageUpdatedDocument = gql`
    subscription PageUpdated {
  event {
    __typename
    ... on PageUpdated {
      __typename
      page {
        id
      }
    }
  }
}
    `;
export const UntypedProductCreatedDocument = gql`
    subscription ProductCreated {
  event {
    __typename
    ... on ProductCreated {
      __typename
      product {
        id
      }
    }
  }
}
    `;
export const UntypedProductDeletedDocument = gql`
    subscription ProductDeleted {
  event {
    __typename
    ... on ProductDeleted {
      __typename
      product {
        id
        variants {
          id
        }
      }
    }
  }
}
    `;
export const UntypedProductUpdatedDocument = gql`
    subscription ProductUpdated {
  event {
    __typename
    ... on ProductUpdated {
      __typename
      product {
        id
      }
    }
  }
}
    `;
export const UntypedProductVariantBackInStockDocument = gql`
    subscription ProductVariantBackInStock {
  event {
    __typename
    ... on ProductVariantBackInStock {
      __typename
      productVariant {
        id
        product {
          id
        }
      }
    }
  }
}
    `;
export const UntypedProductVariantCreatedDocument = gql`
    subscription ProductVariantCreated {
  event {
    __typename
    ... on ProductVariantCreated {
      __typename
      productVariant {
        id
        product {
          id
        }
      }
    }
  }
}
    `;
export const UntypedProductVariantDeletedDocument = gql`
    subscription ProductVariantDeleted {
  event {
    __typename
    ... on ProductVariantDeleted {
      __typename
      productVariant {
        id
        product {
          id
        }
      }
    }
  }
}
    `;
export const UntypedProductVariantDiscountedPriceUpdatedDocument = gql`
    subscription ProductVariantDiscountedPriceUpdated {
  event {
    __typename
    ... on ProductVariantDiscountedPriceUpdated {
      __typename
      productVariant {
        id
        product {
          id
        }
      }
    }
  }
}
    `;
export const UntypedProductVariantOutOfStockDocument = gql`
    subscription ProductVariantOutOfStock {
  event {
    __typename
    ... on ProductVariantOutOfStock {
      __typename
      productVariant {
        id
        product {
          id
        }
      }
    }
  }
}
    `;
export const UntypedProductVariantStockUpdatedDocument = gql`
    subscription ProductVariantStockUpdated {
  event {
    __typename
    ... on ProductVariantStockUpdated {
      __typename
      productVariant {
        id
        product {
          id
        }
      }
    }
  }
}
    `;
export const UntypedProductVariantUpdatedDocument = gql`
    subscription ProductVariantUpdated {
  event {
    __typename
    ... on ProductVariantUpdated {
      __typename
      productVariant {
        id
        product {
          id
        }
      }
    }
  }
}
    `;
export const UntypedTranslationCreatedDocument = gql`
    subscription TranslationCreated {
  event {
    __typename
    ... on TranslationCreated {
      translation {
        ...TranslationWebhookPayload
      }
    }
  }
}
    ${UntypedTranslationWebhookPayloadFragmentDoc}`;
export const UntypedTranslationUpdatedDocument = gql`
    subscription TranslationUpdated {
  event {
    __typename
    ... on TranslationUpdated {
      translation {
        ...TranslationWebhookPayload
      }
    }
  }
}
    ${UntypedTranslationWebhookPayloadFragmentDoc}`;
export const MetadataItemFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MetadataItem"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MetadataItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]} as unknown as DocumentNode<MetadataItemFragment, unknown>;
export const CategoryDataFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CategoryData"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Category"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"ancestors"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"100"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"metadata"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MetadataItem"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MetadataItem"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MetadataItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]} as unknown as DocumentNode<CategoryDataFragment, unknown>;
export const OwnWebhookFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"OwnWebhook"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Webhook"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}}]}}]} as unknown as DocumentNode<OwnWebhookFragment, unknown>;
export const ProductAttributesDataFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProductAttributesData"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SelectedAttribute"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"inputType"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"values"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"boolean"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"inputType"}},{"kind":"Field","name":{"kind":"Name","value":"reference"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<ProductAttributesDataFragment, unknown>;
export const PageDataFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PageData"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Page"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"seoTitle"}},{"kind":"Field","name":{"kind":"Name","value":"seoDescription"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"seoTitle"}},{"kind":"Field","name":{"kind":"Name","value":"seoDescription"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageType"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metadata"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MetadataItem"}}]}},{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ProductAttributesData"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MetadataItem"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MetadataItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProductAttributesData"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SelectedAttribute"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"inputType"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"values"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"boolean"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"inputType"}},{"kind":"Field","name":{"kind":"Name","value":"reference"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<PageDataFragment, unknown>;
export const CategoryNameTranslatedFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CategoryNameTranslated"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Category"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]} as unknown as DocumentNode<CategoryNameTranslatedFragment, unknown>;
export const ProductDataFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProductData"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Product"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"variants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"channelListings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"productType"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"category"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"parent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CategoryNameTranslated"}},{"kind":"Field","name":{"kind":"Name","value":"parent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CategoryNameTranslated"}},{"kind":"Field","name":{"kind":"Name","value":"parent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CategoryNameTranslated"}},{"kind":"Field","name":{"kind":"Name","value":"parent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CategoryNameTranslated"}}]}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"thumbnail"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"url"}}]}},{"kind":"Field","name":{"kind":"Name","value":"media"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"type"}}]}},{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ProductAttributesData"}}]}},{"kind":"Field","name":{"kind":"Name","value":"channelListings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pricing"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"priceRangeUndiscounted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"start"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gross"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"net"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"stop"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gross"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"net"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"priceRange"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"start"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gross"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"net"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"stop"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gross"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"net"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"visibleInListings"}},{"kind":"Field","name":{"kind":"Name","value":"isPublished"}},{"kind":"Field","name":{"kind":"Name","value":"publishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"isAvailableForPurchase"}},{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"collections"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"metadata"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MetadataItem"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CategoryNameTranslated"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Category"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProductAttributesData"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SelectedAttribute"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"inputType"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"values"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"boolean"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"inputType"}},{"kind":"Field","name":{"kind":"Name","value":"reference"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MetadataItem"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MetadataItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]} as unknown as DocumentNode<ProductDataFragment, unknown>;
export const ProductVariantFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProductVariantFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductVariant"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"metadata"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MetadataItem"}}]}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"sku"}},{"kind":"Field","name":{"kind":"Name","value":"pricing"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"price"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gross"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"net"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"discount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gross"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"net"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"onSale"}},{"kind":"Field","name":{"kind":"Name","value":"priceUndiscounted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gross"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"net"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"quantityAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"trackInventory"}},{"kind":"Field","name":{"kind":"Name","value":"channelListings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"price"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ProductAttributesData"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MetadataItem"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MetadataItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProductAttributesData"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SelectedAttribute"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"inputType"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"values"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"boolean"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"inputType"}},{"kind":"Field","name":{"kind":"Name","value":"reference"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<ProductVariantFieldsFragment, unknown>;
export const TranslationWebhookPayloadFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TranslationWebhookPayload"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TranslationTypes"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"productId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductVariantTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"productVariantId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CategoryTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"categoryId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CollectionTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"collectionId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PageTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AttributeTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributeId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AttributeValueTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributeValueId"}},{"kind":"Field","name":{"kind":"Name","value":"attribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributeId"}}]}}]}}]}}]}}]} as unknown as DocumentNode<TranslationWebhookPayloadFragment, unknown>;
export const DisableWebhookDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DisableWebhook"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"webhookUpdate"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"isActive"},"value":{"kind":"BooleanValue","value":false}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errors"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}},{"kind":"Field","name":{"kind":"Name","value":"webhook"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}}]}}]}}]}}]} as unknown as DocumentNode<DisableWebhookMutation, DisableWebhookMutationVariables>;
export const EnableWebhookDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"EnableWebhook"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"webhookUpdate"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"isActive"},"value":{"kind":"BooleanValue","value":true}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"errors"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}},{"kind":"Field","name":{"kind":"Name","value":"webhook"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}}]}}]}}]}}]} as unknown as DocumentNode<EnableWebhookMutation, EnableWebhookMutationVariables>;
export const AttributeForFanOutDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AttributeForFanOut"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"valueIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withValue"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attribute"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"choices"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"1"}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"ids"},"value":{"kind":"Variable","name":{"kind":"Name","value":"valueIds"}}}]}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withValue"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"productTypes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"100"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"productVariantTypes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"100"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<AttributeForFanOutQuery, AttributeForFanOutQueryVariables>;
export const CategoriesForFanOutDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CategoriesForFanOut"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"categories"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"ancestors"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"100"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CategoriesForFanOutQuery, CategoriesForFanOutQueryVariables>;
export const CategoriesForSyncDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CategoriesForSync"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"ids"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageCodeEnum"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"categories"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"ids"},"value":{"kind":"Variable","name":{"kind":"Name","value":"ids"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CategoryData"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MetadataItem"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MetadataItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CategoryData"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Category"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"ancestors"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"100"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"metadata"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MetadataItem"}}]}}]}}]} as unknown as DocumentNode<CategoriesForSyncQuery, CategoriesForSyncQueryVariables>;
export const CategoryIdsForBulkSyncDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CategoryIdsForBulkSync"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"categories"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CategoryIdsForBulkSyncQuery, CategoryIdsForBulkSyncQueryVariables>;
export const ChannelNamesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ChannelNames"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"channels"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]} as unknown as DocumentNode<ChannelNamesQuery, ChannelNamesQueryVariables>;
export const ChannelsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Channels"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"channels"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"currencyCode"}}]}}]}}]} as unknown as DocumentNode<ChannelsQuery, ChannelsQueryVariables>;
export const FetchOwnWebhooksDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"FetchOwnWebhooks"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"app"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"webhooks"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"OwnWebhook"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"OwnWebhook"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Webhook"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}}]}}]} as unknown as DocumentNode<FetchOwnWebhooksQuery, FetchOwnWebhooksQueryVariables>;
export const PageIdsForBulkSyncDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PageIdsForBulkSync"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pages"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}},{"kind":"Argument","name":{"kind":"Name","value":"sortBy"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"field"},"value":{"kind":"EnumValue","value":"CREATED_AT"}},{"kind":"ObjectField","name":{"kind":"Name","value":"direction"},"value":{"kind":"EnumValue","value":"ASC"}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<PageIdsForBulkSyncQuery, PageIdsForBulkSyncQueryVariables>;
export const PageIdsForFanOutDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PageIdsForFanOut"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"where"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PageWhereInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pages"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"Variable","name":{"kind":"Name","value":"where"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<PageIdsForFanOutQuery, PageIdsForFanOutQueryVariables>;
export const PageTypesDataDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PageTypesData"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageTypes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]}}]}}]} as unknown as DocumentNode<PageTypesDataQuery, PageTypesDataQueryVariables>;
export const PageTypesForFanOutDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PageTypesForFanOut"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageTypes"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"IntValue","value":"100"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<PageTypesForFanOutQuery, PageTypesForFanOutQueryVariables>;
export const PagesForSyncDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"PagesForSync"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"ids"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageCodeEnum"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pages"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"ids"},"value":{"kind":"Variable","name":{"kind":"Name","value":"ids"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PageData"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MetadataItem"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MetadataItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProductAttributesData"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SelectedAttribute"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"inputType"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"values"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"boolean"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"inputType"}},{"kind":"Field","name":{"kind":"Name","value":"reference"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PageData"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Page"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"seoTitle"}},{"kind":"Field","name":{"kind":"Name","value":"seoDescription"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"seoTitle"}},{"kind":"Field","name":{"kind":"Name","value":"seoDescription"}}]}},{"kind":"Field","name":{"kind":"Name","value":"pageType"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metadata"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MetadataItem"}}]}},{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ProductAttributesData"}}]}}]}}]} as unknown as DocumentNode<PagesForSyncQuery, PagesForSyncQueryVariables>;
export const ProductIdsForBulkSyncDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ProductIdsForBulkSync"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"products"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}},{"kind":"Argument","name":{"kind":"Name","value":"sortBy"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"field"},"value":{"kind":"EnumValue","value":"CREATED_AT"}},{"kind":"ObjectField","name":{"kind":"Name","value":"direction"},"value":{"kind":"EnumValue","value":"ASC"}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<ProductIdsForBulkSyncQuery, ProductIdsForBulkSyncQueryVariables>;
export const ProductIdsForFanOutDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ProductIdsForFanOut"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"after"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"where"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ProductWhereInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"products"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"after"},"value":{"kind":"Variable","name":{"kind":"Name","value":"after"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"Variable","name":{"kind":"Name","value":"where"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasNextPage"}},{"kind":"Field","name":{"kind":"Name","value":"endCursor"}}]}},{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<ProductIdsForFanOutQuery, ProductIdsForFanOutQueryVariables>;
export const ProductsForSyncDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ProductsForSync"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"ids"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"channel"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageCodeEnum"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"products"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"channel"},"value":{"kind":"Variable","name":{"kind":"Name","value":"channel"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"ids"},"value":{"kind":"Variable","name":{"kind":"Name","value":"ids"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ProductData"}},{"kind":"Field","name":{"kind":"Name","value":"variants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ProductVariantFields"}}]}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CategoryNameTranslated"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Category"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProductAttributesData"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"SelectedAttribute"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"inputType"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"values"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"boolean"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"inputType"}},{"kind":"Field","name":{"kind":"Name","value":"reference"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MetadataItem"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"MetadataItem"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProductData"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Product"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"variants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"channelListings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"productType"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"category"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"parent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CategoryNameTranslated"}},{"kind":"Field","name":{"kind":"Name","value":"parent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CategoryNameTranslated"}},{"kind":"Field","name":{"kind":"Name","value":"parent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CategoryNameTranslated"}},{"kind":"Field","name":{"kind":"Name","value":"parent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CategoryNameTranslated"}}]}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"thumbnail"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"url"}}]}},{"kind":"Field","name":{"kind":"Name","value":"media"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"type"}}]}},{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ProductAttributesData"}}]}},{"kind":"Field","name":{"kind":"Name","value":"channelListings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pricing"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"priceRangeUndiscounted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"start"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gross"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"net"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"stop"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gross"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"net"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"priceRange"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"start"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gross"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"net"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"stop"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gross"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"net"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"visibleInListings"}},{"kind":"Field","name":{"kind":"Name","value":"isPublished"}},{"kind":"Field","name":{"kind":"Name","value":"publishedAt"}},{"kind":"Field","name":{"kind":"Name","value":"isAvailableForPurchase"}},{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"collections"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"metadata"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MetadataItem"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProductVariantFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductVariant"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"metadata"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MetadataItem"}}]}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withTranslation"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"sku"}},{"kind":"Field","name":{"kind":"Name","value":"pricing"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"price"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gross"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"net"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"discount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gross"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"net"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"onSale"}},{"kind":"Field","name":{"kind":"Name","value":"priceUndiscounted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gross"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"net"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"quantityAvailable"}},{"kind":"Field","name":{"kind":"Name","value":"trackInventory"}},{"kind":"Field","name":{"kind":"Name","value":"channelListings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"price"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"attributes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ProductAttributesData"}}]}}]}}]} as unknown as DocumentNode<ProductsForSyncQuery, ProductsForSyncQueryVariables>;
export const ReferencedObjectTranslationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ReferencedObjectTranslations"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LanguageCodeEnum"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"productIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withProducts"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"variantIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withVariants"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"pageIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withPages"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"categoryIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withCategories"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"collectionIds"}},"type":{"kind":"NonNullType","type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"withCollections"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"products"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"ids"},"value":{"kind":"Variable","name":{"kind":"Name","value":"productIds"}}}]}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withProducts"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"productVariants"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"ids"},"value":{"kind":"Variable","name":{"kind":"Name","value":"variantIds"}}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withVariants"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"product"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"pages"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"ids"},"value":{"kind":"Variable","name":{"kind":"Name","value":"pageIds"}}}]}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withPages"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"categories"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"ids"},"value":{"kind":"Variable","name":{"kind":"Name","value":"categoryIds"}}}]}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withCategories"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"collections"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}},{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"ids"},"value":{"kind":"Variable","name":{"kind":"Name","value":"collectionIds"}}}]}}],"directives":[{"kind":"Directive","name":{"kind":"Name","value":"include"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"if"},"value":{"kind":"Variable","name":{"kind":"Name","value":"withCollections"}}}]}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"translation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"languageCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"languageCode"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<ReferencedObjectTranslationsQuery, ReferencedObjectTranslationsQueryVariables>;
export const ShopLanguagesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ShopLanguages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"shop"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"languages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"language"}}]}}]}}]}}]} as unknown as DocumentNode<ShopLanguagesQuery, ShopLanguagesQueryVariables>;
export const ShopVersionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ShopVersion"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"shop"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"version"}}]}}]}}]} as unknown as DocumentNode<ShopVersionQuery, ShopVersionQueryVariables>;
export const TranslationSyncStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TranslationSyncStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"app"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"permissions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}}]}},{"kind":"Field","name":{"kind":"Name","value":"webhooks"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}},{"kind":"Field","name":{"kind":"Name","value":"targetUrl"}}]}}]}}]}}]} as unknown as DocumentNode<TranslationSyncStatusQuery, TranslationSyncStatusQueryVariables>;
export const VariantProductForFanOutDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"VariantProductForFanOut"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"productVariant"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"product"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]} as unknown as DocumentNode<VariantProductForFanOutQuery, VariantProductForFanOutQueryVariables>;
export const VariantsPurchasabilityDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"VariantsPurchasability"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"ids"}},"type":{"kind":"ListType","type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"first"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"productVariants"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"ids"},"value":{"kind":"Variable","name":{"kind":"Name","value":"ids"}}},{"kind":"Argument","name":{"kind":"Name","value":"first"},"value":{"kind":"Variable","name":{"kind":"Name","value":"first"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"node"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"channelListings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}},{"kind":"Field","name":{"kind":"Name","value":"isAvailableForPurchase"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<VariantsPurchasabilityQuery, VariantsPurchasabilityQueryVariables>;
export const CategoryCreatedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"CategoryCreated"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CategoryCreated"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"category"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CategoryCreatedSubscription, CategoryCreatedSubscriptionVariables>;
export const CategoryDeletedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"CategoryDeleted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CategoryDeleted"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"category"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CategoryDeletedSubscription, CategoryDeletedSubscriptionVariables>;
export const CategoryUpdatedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"CategoryUpdated"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CategoryUpdated"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"category"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CategoryUpdatedSubscription, CategoryUpdatedSubscriptionVariables>;
export const PageCreatedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"PageCreated"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PageCreated"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"page"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<PageCreatedSubscription, PageCreatedSubscriptionVariables>;
export const PageDeletedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"PageDeleted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PageDeleted"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"page"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<PageDeletedSubscription, PageDeletedSubscriptionVariables>;
export const PageUpdatedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"PageUpdated"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PageUpdated"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"page"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<PageUpdatedSubscription, PageUpdatedSubscriptionVariables>;
export const ProductCreatedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"ProductCreated"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductCreated"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"product"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<ProductCreatedSubscription, ProductCreatedSubscriptionVariables>;
export const ProductDeletedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"ProductDeleted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductDeleted"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"product"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"variants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<ProductDeletedSubscription, ProductDeletedSubscriptionVariables>;
export const ProductUpdatedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"ProductUpdated"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductUpdated"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"product"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<ProductUpdatedSubscription, ProductUpdatedSubscriptionVariables>;
export const ProductVariantBackInStockDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"ProductVariantBackInStock"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductVariantBackInStock"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"productVariant"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"product"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<ProductVariantBackInStockSubscription, ProductVariantBackInStockSubscriptionVariables>;
export const ProductVariantCreatedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"ProductVariantCreated"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductVariantCreated"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"productVariant"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"product"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<ProductVariantCreatedSubscription, ProductVariantCreatedSubscriptionVariables>;
export const ProductVariantDeletedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"ProductVariantDeleted"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductVariantDeleted"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"productVariant"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"product"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<ProductVariantDeletedSubscription, ProductVariantDeletedSubscriptionVariables>;
export const ProductVariantDiscountedPriceUpdatedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"ProductVariantDiscountedPriceUpdated"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductVariantDiscountedPriceUpdated"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"productVariant"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"product"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<ProductVariantDiscountedPriceUpdatedSubscription, ProductVariantDiscountedPriceUpdatedSubscriptionVariables>;
export const ProductVariantOutOfStockDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"ProductVariantOutOfStock"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductVariantOutOfStock"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"productVariant"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"product"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<ProductVariantOutOfStockSubscription, ProductVariantOutOfStockSubscriptionVariables>;
export const ProductVariantStockUpdatedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"ProductVariantStockUpdated"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductVariantStockUpdated"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"productVariant"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"product"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<ProductVariantStockUpdatedSubscription, ProductVariantStockUpdatedSubscriptionVariables>;
export const ProductVariantUpdatedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"ProductVariantUpdated"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductVariantUpdated"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"Field","name":{"kind":"Name","value":"productVariant"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"product"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<ProductVariantUpdatedSubscription, ProductVariantUpdatedSubscriptionVariables>;
export const TranslationCreatedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"TranslationCreated"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TranslationCreated"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translation"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TranslationWebhookPayload"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TranslationWebhookPayload"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TranslationTypes"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"productId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductVariantTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"productVariantId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CategoryTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"categoryId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CollectionTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"collectionId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PageTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AttributeTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributeId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AttributeValueTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributeValueId"}},{"kind":"Field","name":{"kind":"Name","value":"attribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributeId"}}]}}]}}]}}]}}]} as unknown as DocumentNode<TranslationCreatedSubscription, TranslationCreatedSubscriptionVariables>;
export const TranslationUpdatedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"TranslationUpdated"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"event"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TranslationUpdated"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translation"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"TranslationWebhookPayload"}}]}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"TranslationWebhookPayload"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"TranslationTypes"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"__typename"}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"productId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ProductVariantTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"productVariantId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CategoryTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"categoryId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CollectionTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"collectionId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"PageTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pageId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AttributeTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributeId"}}]}}]}},{"kind":"InlineFragment","typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AttributeValueTranslation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatableContent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributeValueId"}},{"kind":"Field","name":{"kind":"Name","value":"attribute"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attributeId"}}]}}]}}]}}]}}]} as unknown as DocumentNode<TranslationUpdatedSubscription, TranslationUpdatedSubscriptionVariables>;