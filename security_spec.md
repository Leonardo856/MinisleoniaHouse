# Security Specification - Minisleonia House

## Data Invariants
- A `Property` must have a title, location, and price >= 0.
- A `ContactRequest` must be linked to a valid `propertyId`.
- Only the Admin can create, update, or delete `properties`.
- Anyone can read `active` properties.
- Anyone can create a `ContactRequest` (representing the payment flow).
- Only the Admin can read or update `ContactRequest` status.

## The Dirty Dozen Payloads (Rejection Targets)
1. Creating a property as a non-admin.
2. Updating `property.ownerPhone` as a non-admin.
3. Reading `ContactRequest` documents as a non-admin.
4. Setting `ContactRequest.status` to 'verified' when creating.
5. Creating a property with a price < 0.
6. Creating a property with more than 5 images (limit from user request).
7. Creating a property with more than 3 videos.
8. Deleting a property as a non-admin.
9. Injecting a massive string into `property.title`.
10. Updating a `ContactRequest` after it has been rejected (terminal state).
11. Modifying `ContactRequest.clientPhone` after creation.
12. Listing all `ContactRequest` files without admin privileges.

## Test Runner Logic
The `firestore.rules` will be validated against these scenarios to ensure `PERMISSION_DENIED` where appropriate.
