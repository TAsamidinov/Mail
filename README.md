# Mail – CS50 Web Project

## Description
This project is part of Harvard’s **CS50 Web Programming with Python and JavaScript** course.  
It implements a single-page email client that allows users to **send, receive, archive, and reply to emails** without reloading the page. The application is built with **JavaScript for the frontend** and **Django for the backend API**.

The goal of this project is to practice **asynchronous JavaScript**, **fetch API requests**, and **dynamic DOM manipulation** while integrating with Django’s models and routes.

---

## Features
- 📩 **Inbox, Sent, and Archived mailboxes** – Users can navigate between different mail folders dynamically.  
- ✉️ **Compose new email** – Submit new messages using a form that asynchronously communicates with the server.  
- 📨 **View emails** – Click on an email to read its full content without a page refresh.  
- 🔁 **Reply** – Users can reply to an email, with fields pre-filled automatically.  
- 📥 **Archive / Unarchive** – Toggle emails between the inbox and archive seamlessly.  
- ✅ **Single-page app behavior** – All actions happen dynamically with JavaScript, avoiding full page reloads.  

---

## Technologies Used
- **Python (Django)** – Backend framework  
- **JavaScript (ES6)** – Frontend interactivity and async handling  
- **HTML5 / CSS3** – UI structure and styling  
- **Bootstrap** – Styling and responsive layout  
- **SQLite3** – Default database for development  

---
## License

This project is part of the CS50 Web Programming with Python and JavaScript course.
For educational use only.

## Installation and Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/TAsamidinov/mail.git
   cd mail
