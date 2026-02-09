# Migration Complete! 🚀

I have successfully migrated the "Book Lending" system to an "Apartment Booking" system.

## Summary of Changes
1.  **Refactored Database**:
    -   Renamed `items` -> `rooms`
    -   Renamed `borrowings` -> `bookings`
    -   Added fields: `price_per_night`, `bed_type`, `has_ac`, `total_price`, etc.
2.  **Updated Logic**:
    -   Created `Room` and `Booking` Service/Controller/Routes.
    -   Implemented `total_price` calculation & stock management.
3.  **Cleanup**:
    -   Deleted old files.
    -   Updated `index.js`.
    -   Updated `API_CURL_EXAMPLES.md`.

## Verification
Database has been migrated and seeded.
You can run `npm start` and check `API_CURL_EXAMPLES.md` for testing.
