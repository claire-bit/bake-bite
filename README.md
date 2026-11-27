<h1 align="center">Bake & Bite</h1>

<p align="center">
  A modern bakery and quick bites platform.<br>
  React storefront with a Django REST backend. Local payments are in progress.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-in%20development-orange" alt="Status">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React">
  <img src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/TailwindCSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/Framer%20Motion-12-0055FF?logo=framer&logoColor=white" alt="Framer Motion">
  <img src="https://img.shields.io/badge/Django-5.2-092E20?logo=django&logoColor=white" alt="Django">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL">
</p>

<!-- Add a live demo link here once you deploy, for example: -->
<!-- ## Live Demo -->
<!-- Frontend: [your-app.netlify.app](https://your-app.netlify.app) -->

<!-- Add screenshots to docs/screenshots and uncomment:

## Screenshots

| Home | Products |
| --- | --- |
| ![Home](docs/screenshots/home.png) | ![Products](docs/screenshots/products.png) |

| Product Details | Cart |
| --- | --- |
| ![Product Details](docs/screenshots/product-detail.png) | ![Cart](docs/screenshots/cart.png) |

| Login | Register |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Register](docs/screenshots/register.png) |

-->

## Overview

Bake & Bite is a full-stack web platform for browsing and ordering fresh bakes and quick bites. The frontend is an animated, mobile-first single-page app built with React, TailwindCSS, Framer Motion, and React Router. It talks to a Django REST API that handles the product catalog, carts, orders, reviews, and email-based authentication. Local payments through Paystack and M-Pesa (Daraja STK Push) are being integrated and tested.

## Features

**Storefront**
- Responsive, animated homepage
- Product listing and product detail pages
- Smooth page transitions and micro-interactions with Framer Motion
- Toast notifications for user feedback

**Accounts**
- Sign up and log in with email
- Email verification page
- JWT authentication

**Shopping**
- Product catalog with image support
- Shopping cart
- Orders
- Product reviews

### In progress

- Paystack payments
- M-Pesa payments (Daraja STK Push), backend built and awaiting sandbox testing
- Deployment of the frontend and API

## Tech Stack

**Frontend**

| Purpose        | Technology                  |
| -------------- | --------------------------- |
| Framework      | React 19                    |
| Build tool     | Vite 7                      |
| Routing        | React Router 7              |
| Styling        | Tailwind CSS 4              |
| Animation      | Framer Motion               |
| Icons          | Lucide React                |
| HTTP client    | Axios                       |
| Notifications  | React Hot Toast             |

**Backend**

| Purpose        | Technology                                  |
| -------------- | ------------------------------------------- |
| Framework      | Django 5.2, Django REST Framework           |
| Authentication | SimpleJWT                                   |
| Database       | PostgreSQL (psycopg2)                       |
| Images         | Pillow                                      |
| API tooling    | django-cors-headers                         |
| Configuration  | python-decouple                             |
| Payments       | M-Pesa Daraja API, Paystack (in progress)   |

## Project Structure

```
bake-bite/
├── backend/
│   ├── bakenbite/       # Django project settings and URLs
│   ├── users/           # Accounts and authentication
│   ├── products/        # Product catalog
│   ├── cart/            # Shopping cart
│   ├── orders/          # Orders
│   ├── payments/        # M-Pesa and Paystack
│   ├── reviews/         # Product reviews
│   └── manage.py
├── frontend/
│   ├── public/
│   └── src/
├── docs/
│   └── screenshots/
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Python 3.10+
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/claire-bit/bake-bite.git
cd bake-bite
```

### 2. Set up the backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in `backend/`. Never commit it.

```env
SECRET_KEY=your-secret-key
DEBUG=True
DB_NAME=bakenbite
DB_USER=postgres
DB_PASSWORD=your-password
DB_HOST=localhost
DB_PORT=5432

MPESA_CONSUMER_KEY=your-key
MPESA_CONSUMER_SECRET=your-secret
MPESA_SHORTCODE=your-shortcode
MPESA_PASSKEY=your-passkey
PAYSTACK_SECRET_KEY=your-key
```

Run the migrations and start the server:

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The API runs at `http://127.0.0.1:8000/`.

### 3. Set up the frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173/`.

### Available frontend scripts

| Command           | Description                       |
| ----------------- | --------------------------------- |
| `npm run dev`     | Start the Vite development server |
| `npm run build`   | Create a production build         |
| `npm run preview` | Preview the production build      |
| `npm run lint`    | Lint the codebase with ESLint     |

## Roadmap

- [x] Product catalog, cart, orders, and reviews
- [x] Email-based authentication with verification
- [ ] Test M-Pesa STK Push in the Daraja sandbox
- [ ] Finish and test Paystack payments
- [ ] Deploy the API and the frontend
- [ ] Order tracking and history for customers
- [ ] Admin tools for managing products and orders
- [ ] Image optimization for faster page loads
- [ ] Automated tests and CI
- [ ] API documentation

## Contributing

Contributions are welcome.

1. Fork the repo
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push and open a Pull Request

## Author

**Claire (Mutindi Musau)**
Nairobi, Kenya

GitHub: [@claire-bit](https://github.com/claire-bit) · LinkedIn: [Claire Mutindi](https://www.linkedin.com/in/claire-mutindi-0b5469252/)

## License

Distributed under the MIT License. See `LICENSE` for details.
