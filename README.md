# WanderLust – Full Stack Travel Listing & Booking Platform

WanderLust is a full-stack travel listing web application that allows users to explore travel accommodations, create their own property listings, share reviews, save favourite properties, and book their preferred stays.

The platform provides a simple and user-friendly interface for travellers and property owners, with authentication, listing management, wishlist functionality, and a booking management system.

## Features

### 1. User Authentication
- User registration and login.
- Secure authentication using Passport.js.
- Session-based user authentication.
- Protected routes for authenticated users.
- Logout functionality.

### 2. Property Listings
- Browse all available travel properties.
- Create new property listings.
- Edit existing listings.
- Delete listings.
- View detailed property information.
- Display property images, descriptions, prices, and locations.
- Property ownership and authorization.

### 3. Search, Filters & Pagination
- Search properties by title and location.
- Filter listings by country, state, and city.
- Filter properties by property type.
- Filter properties using minimum and maximum price.
- Pagination for better browsing experience.

### 4. Reviews & Ratings
- Users can write reviews for properties.
- Provide ratings from 1 to 5 stars.
- Display reviews on property detail pages.
- Delete reviews created by the logged-in user.
- Review authorization to protect user data.

### 5. Wishlist / Favourite Properties
- Add properties to a personal wishlist.
- Remove properties from the wishlist.
- Save favourite accommodations for future reference.
- View all saved properties on a dedicated Wishlist page.
- Prevent duplicate wishlist entries.
- User-specific wishlist management.
- Authentication-protected wishlist functionality.

### 6. Property Booking System
- Book available properties directly from their detail pages.
- Select check-in and check-out dates.
- Select the number of guests.
- Automatically calculate the number of nights.
- Calculate the total booking price based on the property's price per night.
- Display booking details and total cost in INR.
- Validate booking dates and guest information.
- Prevent overlapping confirmed bookings for the same property.

### 7. Booking Management
- View personal bookings through the My Bookings page.
- View booking details and booking status.
- Cancel pending bookings.
- Property owners can view booking requests for their listings.
- Property owners can confirm or cancel booking requests.
- Booking statuses: Pending, Confirmed, and Cancelled.
- Authorization to ensure users and property owners manage only their permitted bookings.

### 8. User-Friendly Interface
- Responsive design using HTML, CSS and Bootstrap.
- Dynamic pages rendered using EJS.
- Flash messages for success and error notifications.
- Easy navigation between different sections.
- Consistent layout and styling.

## Tech Stack

**Frontend**
- HTML5
- CSS3
- JavaScript
- Bootstrap
- EJS (Embedded JavaScript Templates)

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Authentication & Validation**
- Passport.js
- Passport-Local-Mongoose
- Joi
- Express-session
- Connect-flash

**Version Control**
- Git
- GitHub

## Project Structure

```text
WanderLust/
│
├── controllers/
│   ├── listings.js
│   ├── reviews.js
│   ├── users.js
│   └── [wishlist and booking controllers]
│
├── models/
│   ├── listing.js
│   ├── review.js
│   ├── user.js
│   └── [booking model]
│
├── routes/
│   ├── listing.js
│   ├── review.js
│   ├── user.js
│   └── [wishlist and booking routes]
│
├── views/
│   ├── listings/
│   ├── users/
│   └── layouts/
│
├── public/
│   ├── css/
│   └── js/
│
├── utils/
├── middleware.js
├── schema.js
├── app.js
├── package.json
├── .gitignore
└── README.md
```

*Note: The folder structure above is representative. Keep the actual filenames and directories from the project.*

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/aditi968malviya/wanderlust-fullstack.git
```

### 2. Navigate to the Project Directory

```bash
cd wanderlust-fullstack
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory.

```env
MONGO_URL=mongodb://127.0.0.1:27017/wanderlust
SECRET=your_session_secret
PORT=8080
```

Use your own MongoDB connection string if you are using MongoDB Atlas.

Keep your `.env` file private and never upload it to GitHub.

### 5. Run the Application

```bash
node app.js
```

### 6. Open in Browser

```text
http://localhost:8080
```

## Application Workflow

1. Register or log in to your account.
2. Browse available travel properties.
3. Search and filter listings according to your preferences.
4. View detailed property information.
5. Add favourite properties to your wishlist.
6. Submit reviews and ratings.
7. Select a property and enter booking details.
8. View the automatically calculated booking amount.
9. Manage your bookings and check their status.
10. Property owners can manage booking requests for their listings.

## Security & Validation

- Authentication using Passport.js.
- Protected routes using authentication middleware.
- Listing ownership verification.
- Review author authorization.
- Server-side input validation using Joi.
- Booking date and guest validation.
- User-specific wishlist and booking access.
- Booking availability and date-overlap validation.

## Future Scope

- Online payment integration.
- Email notifications for booking updates.
- Advanced property recommendations.
- Enhanced travel planning features.

## Author

**Aditi Malviya**

B.Tech – Information Technology

GitHub: [aditi968malviya](https://github.com/aditi968malviya)

---

*WanderLust – Explore Places, Discover Stays, and Make Every Journey Memorable.*