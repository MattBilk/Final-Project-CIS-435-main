# Final-Project-CIS-435
Matthew Bilko and Francisco Hernandez Clothing Store


Matthews Commits: 

Commit #1: 11/30
- Created React frontend and structure for the storefront.

Commit #2: 12/2
- Added CSS styling for frontend and changed appearance and layout of product display.
<img width="1274" height="674" alt="image" src="https://github.com/user-attachments/assets/96f3a5ca-4e3f-4b99-95e1-a2c430748683" />


Commit #3: 12/5
- Added shopping cart functionality, which is adding and removing products, while also seeing product prices in cart. Also added styling for cart.
<img width="1280" height="582" alt="image" src="https://github.com/user-attachments/assets/1e8a8f3d-dd50-4c18-b20d-ad7be917339f" />


Commit #4: 12/6
- Created the SQLite database and product table. Added products to database.

Commit #5: 12/7 into 12/8
- Connected frontend to backend. Added a route for the backend to get products and configured frontend to display products correctly from SQLite.

Commit #6: 12/8
- Created user tables in SQLite, including emial, name, password, with administrator status. This is backend registration for now using password hashing and authentication tokens.

Commit #7: 12/8
- Quick start-app function for quickly loading up the site.
<img width="637" height="271" alt="image" src="https://github.com/user-attachments/assets/b91920a4-ccc3-4fb7-acbe-ad55b210ca68" />


Commit #8: 12/14
- Updated registration and login forms, now using email and first name. Adjusted backend connection for local hosts. Moved welcome message below nav bar.
<img width="352" height="408" alt="image" src="https://github.com/user-attachments/assets/8cbc1d39-75f6-4838-8ff2-20fd21fff313" />
<img width="365" height="310" alt="image" src="https://github.com/user-attachments/assets/f499ad54-6d45-407f-9c5a-a9044bb7187e" />
<img width="1280" height="155" alt="image" src="https://github.com/user-attachments/assets/1a3f6f60-721c-4267-89bb-0dbbbfcaa952" />

Francisco's Commits:

Commit #8: 12/8

Updated the SQLite users table to include the last name attribute.

Implemented a database migration to support existing user accounts without deleting existing data.

Commit #9: 12/9

Implemented frontend registration and login functionality.

Connected registration and login forms to backend API endpoints.

Implemented password hashing and JWT authentication.

Added session management and logout functionality.

Commit #10: 12/9

Created the customer Account page to display personal information.

Added functionality to retrieve authenticated user information from the SQLite database.

Displayed user ID, username, last name, and account type.

Commit #11: 12/10

Created Orders and Order Items tables in the SQLite database.

Connected purchases to individual customer accounts.

Implemented backend checkout functionality to calculate purchase totals and store order information.

Added database transactions to prevent incomplete purchases.

Successfully tested backend checkout and database storage.
![alt text](image-1.png)
Commit #12: 12/12

Implemented and tested frontend simulated checkout, allowing customers to complete purchases directly from the shopping cart.

Added purchase confirmation displaying the order ID and total purchase amount.

Added functionality to automatically clear the shopping cart after a successful purchase.

Commit #13: 12/12

Implemented customer purchase history associated with individual user accounts.

Added functionality to retrieve previous orders, purchase dates, product names, quantities, and purchase totals.

Successfully tested purchase history retrieval from the database.

Created a purchase history section on the customer Account page.
![alt text](image-2.png)
Commit #14: 12/14

Successfully tested frontend purchase history and verified that previous purchases display correctly on the Account page.

Added product images for shirts, hoodies, pants, shorts, and shoes.

Connected product images to their corresponding products.

Updated CSS styling to maintain consistent product image dimensions and layout.

Updated purchase history visibility to restrict its display to the Account page.

Completed implementation of all eight assigned customer-facing features.

