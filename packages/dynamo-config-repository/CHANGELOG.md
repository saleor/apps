# @saleor/dynamo-config-repository

## 1.0.11

### Patch Changes

- d102566: Reading a channel's configuration now returns "no configuration" when the channel was set to "None", and returns an error instead of throwing when a stored configuration cannot be read (failed validation or decryption, or a DynamoDB failure). Before, an unassigned channel was reported as an invalid lookup, and one unreadable configuration crashed the caller.

## 1.0.10

### Patch Changes

- @saleor/apps-logger@1.6.11

## 1.0.9

### Patch Changes

- Updated dependencies [1053c98]
  - @saleor/apps-logger@1.6.10

## 1.0.8

### Patch Changes

- Updated dependencies [c1a728f]
  - @saleor/apps-logger@1.6.9

## 1.0.7

### Patch Changes

- Updated dependencies [ab5a656]
  - @saleor/apps-logger@1.6.8

## 1.0.6

### Patch Changes

- Updated dependencies [4c5c512]
  - @saleor/apps-logger@1.6.7

## 1.0.5

### Patch Changes

- @saleor/apps-logger@1.6.6

## 1.0.4

### Patch Changes

- Updated dependencies [53fa836]
  - @saleor/apps-logger@1.6.5

## 1.0.3

### Patch Changes

- 3ecde04: Updated @saleor/app-sdk to v1.7.1
- Updated dependencies [3ecde04]
  - @saleor/errors@1.0.2
  - @saleor/apps-logger@1.6.4

## 1.0.2

### Patch Changes

- @saleor/apps-logger@1.6.3

## 1.0.1

### Patch Changes

- 98459d79: Updated Next.js to 15.2.6
- Updated dependencies [98459d79]
  - @saleor/errors@1.0.1
  - @saleor/apps-logger@1.6.2

## 1.0.0

### Major Changes

- 44a9bfd3: Introduce opinionated repository that works only with DynamoDB and operates on injected app config. Internally it also manages relation between config and provided channels

### Patch Changes

- Updated dependencies [b07a2e12]
  - @saleor/errors@1.0.0
  - @saleor/apps-logger@1.6.1
