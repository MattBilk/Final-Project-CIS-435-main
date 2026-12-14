# Final-Project-CIS-435
Matthew Bilko and Francisco Hernandez Clothing Store

Commit #1: 11/30
- Created React frontend and structure for the storefront.

Commit #2: 12/2
- Added CSS styling for frontend and changed appearance and layout of product display.

Commit #3: 12/5
- Added shopping cart functionality, which is adding and removing products, while also seeing product prices in cart. Also added styling for cart.

Commit #4: 12/6
- Created the SQLite database and product table. Added products to database.

Commit #5: 12/7 into 12/8
- Connected frontend to backend. Added a route for the backend to get products and configured frontend to display products correctly from SQLite.

Commit #6: 12/8
- Created user tables in SQLite, including emial, name, password, with administrator status. This is backend registration for now using password hashing and authentication tokens.

Commit #7: 12/8
-Quick start-app function for quickly loading up the site.

Commit #8: 12/8
- Modified the existing users table to include a last name attribute while preserving previously registered accounts.
- Implemented frontend registration, allowing customers to create accounts using their username, last name, and password.
- Added input validation, duplicate username detection, and registration confirmation messages.

Commit #9: 12/9
- Implemented frontend login and logout functionality, allowing registered customers to securely access their accounts.
- Added session persistence so customers remain logged in when refreshing the website.
- Created an Account page displaying the customer's user ID, username, last name, and account type.
- Updated the navigation menu based on the customer's authentication status.

Commit #10: 12/9
- Created orders and order_items database tables to store customer purchases and individual purchased products.
- Established relationships between users, orders, and products.
- Connected purchases to individual customer accounts.
- Implemented backend checkout functionality that validates products, calculates quantities, and determines the total purchase price.
- Implemented database transactions to prevent incomplete purchases from being saved.
- Successfully tested a simulated purchase of two shirts and one hoodie, totaling $100.

Commit #11: 12/10
- Resolved merge conflicts and integrated the user authentication, account management, and backend checkout functionality into the main branch.

Commit #12: 12/12
- Successfully tested frontend simulated checkout, allowing customers to complete purchases directly from the shopping cart.
- Added purchase confirmation displaying the order ID and total purchase amount.
- Verified that the shopping cart automatically clears after a successful purchase.

Commit #13: 12/12
- Implemented customer purchase history associated with individual user accounts.
- Added functionality to retrieve previous orders, purchase dates, product names, quantities, and purchase totals.
- Successfully tested purchase history retrieval from the database.
- Added a purchase history section to the Account page, with frontend testing pending.

Commit #14: 12/14
- Successfully tested frontend purchase history and verified that previous purchases display correctly on the Account page.
- Added product images for shirts, hoodies, pants, shorts, and shoes.
- Connected product images to their corresponding products.
- Updated CSS styling to maintain consistent product image dimensions and layout.
- Fixed purchase history visibility to restrict its display to the Account page.
- Completed implementation of all eight assigned customer-facing features.

