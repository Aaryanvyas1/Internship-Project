# Alignbox - Full-Stack Chat Application

This is a complete, real-time chat application built for the Alignbox internship assignment. It features a Node.js/Express backend, a MySQL database, and a dynamic frontend built with vanilla JavaScript.

## ✨ Features
-   **User Authentication**: Secure signup, login, and email verification.
-   **Guest Access**: Users can join rooms temporarily as guests.
-   **Room Management**: Registered users can create and join chat rooms with unique codes.
-   **Real-Time Messaging**: Messages appear instantly with polling.
-   **Anonymous Mode**: Users can send messages anonymously with a UI toggle.
-   **Attachments**: Image and file sharing with a dedicated attachment viewer.
-   **Custom UI**: Custom-designed interface with animations and a dynamic theme.

## 🛠️ Tech Stack
-   **Frontend**: HTML, CSS, JavaScript
-   **Backend**: Node.js, Express.js
-   **Database**: MySQL
-   **File Uploads**: Multer
-   **Email Testing**: Nodemailer with Ethereal

## 🚀 How to Run Locally

1.  **Backend Setup**:
    -   Navigate to the `Backend` folder: `cd Backend`
    -   Install dependencies: `npm install`
    -   Run the database script `schema.sql` in your MySQL server.
    -   Update the database credentials in `db.js`.
    -   Start the server: `npm run dev` (runs on `http://localhost:3001`)

2.  **Frontend Setup**:
    -   Open the `Frontend` folder in VS Code.
    -   Install the "Live Server" extension.
    -   Right-click `index.html` and select "Open with Live Server".
    -   The app will open at a URL like `http://127.0.0.1:5500/Frontend/index.html`.